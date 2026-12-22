// Same-origin gateway. All credentials remain in runtime bindings.
const reply = (status, data) => new Response(JSON.stringify(data), {
  status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
const fail = (status, code) => reply(status,{ok:false,code});
const fields = {'First name':80,'Last name':80,'Phone number':100,email:254,Request:120,Date:10,Quantity:100,Details:2000};
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
export function validate(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.id !== 'string' || !idPattern.test(raw.id) ||
      typeof raw.token !== 'string' || !raw.token || raw.token.length > 2048 ||
      raw._honey !== '') return null;
  const data = {id:raw.id};
  for (const [key,max] of Object.entries(fields)) {
    const value = raw[key] ?? '';
    if (typeof value !== 'string' || value.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) return null;
    data[key] = value.trim();
  }
  if (!data['First name'] || !data['Last name'] || !data.Request ||
      !/^\+[1-9]\d{0,3} \d{5,14} \([^()\r\n]{1,70}\)$/.test(data['Phone number']) ||
      data['Phone number'].split(' (')[0].replace(/\D/g,'').length > 15 ||
      (data.email && !emailPattern.test(data.email))) return null;
  if (data.Date && (!/^\d{4}-\d{2}-\d{2}$/.test(data.Date) ||
      Number.isNaN(Date.parse(data.Date)) || new Date(data.Date).toISOString().slice(0,10) !== data.Date)) return null;
  return data;
}
async function readLimited(request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error('body');
  const decoder = new TextDecoder('utf-8',{fatal:true});
  let size=0, text='';
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      size+=value.byteLength;
      if (size>16384) throw Error('body');
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  } finally { await reader.cancel().catch(()=>{}); }
}
export async function onRequest({request,env}) {
  const url = new URL(request.url);
  const configured = env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY &&
    typeof env.BACKEND_SECRET === 'string' && env.BACKEND_SECRET.length>=32 &&
    /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(env.APPS_SCRIPT_URL || '');
  if (request.method==='GET') return configured ? reply(200,{siteKey:env.TURNSTILE_SITE_KEY}) : fail(503,'not_configured');
  if (request.method!=='POST') return fail(405,'method');
  if (request.headers.get('Origin')!==url.origin) return fail(403,'origin');
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||'')) return fail(415,'content_type');
  if (!configured) return fail(503,'not_configured');
  let raw;
  try { raw=await readLimited(request); } catch { return fail(400,'invalid'); }
  const data=validate(raw);
  if (!data) return fail(400,'invalid');
  try {
    const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:raw.token}),
      signal:AbortSignal.timeout(7000)
    });
    const verified=await check.json();
    if (!check.ok || verified.success!==true || verified.hostname!==url.hostname || verified.action!=='bakery_inquiry')
      return fail(403,'verification');
    // Google ContentService redirects its response to googleusercontent.com; fetch follows it.
    const upstream=await fetch(env.APPS_SCRIPT_URL,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({secret:env.BACKEND_SECRET,data}),redirect:'follow',signal:AbortSignal.timeout(20000)
    });
    if (!upstream.ok) return fail(502,'unconfirmed');
    const result=await upstream.json();
    if (result.ok===true && result.id===data.id && result.saved===true)
      return reply(200,{ok:true,id:data.id});
    if (result.code==='limit') return fail(429,'limit');
    if (result.code==='conflict') return fail(409,'conflict');
    return fail(502,'unconfirmed');
  } catch { return fail(502,'unconfirmed'); }
}
