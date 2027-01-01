// Test copy only: stands in for the enquiry service, so nothing leaves this page.
{
 const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}})
 const real=window.fetch.bind(window)
 window.fetch=async(input,init={})=>{
  const url=new URL(typeof input==='string'?input:input.url||input,document.baseURI)
  // This host does not serve .glb files to pages, so the same model travels as text.
  if(url.pathname.endsWith('/baker.glb')){
   const [text]=await(await real('assets/baker/baker-model.json')).json()
   return new Response(Uint8Array.from(atob(text),c=>c.charCodeAt(0)),{headers:{'Content-Type':'model/gltf-binary'}})
  }
  if(!url.pathname.endsWith('/api/inquiry'))return real(input,init)
  if((init.method||'GET')==='GET')return json({siteKey:'test'})
  const data=JSON.parse(init.body)
  await new Promise(r=>setTimeout(r,4500))
  // Type the word "fail" in any box to see the "could not confirm" path.
  const typed=Object.entries(data).some(([k,v])=>k!=='id'&&k!=='token'&&/\bfail\b/i.test(v))
  return typed?json({ok:false},500):json({ok:true,id:data.id})
 }
 window.turnstile={render:(el,o)=>{window.turnstile.go=()=>setTimeout(()=>o.callback('test'),50);window.turnstile.go();return 1},reset:()=>window.turnstile.go()}
 // Email links would write to the real bakery, so they are switched off here.
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="mailto:"]');if(a){e.preventDefault();a.textContent='Email is off in this test copy'}},true)
 const note=t=>{const p=document.createElement('p');p.textContent=t;p.style.cssText='margin:0;padding:8px 14px;background:#5b2333;color:#fff;font:600 14px/1.35 system-ui,sans-serif;text-align:center';return p}
 const text='Test copy. Nothing you type is sent to the bakery.'
 const bar=note(text);bar.style.cssText+=';position:fixed;inset:auto 0 0;z-index:50';document.body.append(bar)
 const inner=note(text);inner.style.cssText+=';border-radius:8px;padding:0 10px;line-height:32px';document.querySelector('#inquiryForm,#formBox form').before(inner)
}
