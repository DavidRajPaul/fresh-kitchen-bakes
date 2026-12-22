import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const source=await readFile(new URL('../functions/api/inquiry.js',import.meta.url),'utf8');
const {onRequest,validate}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const id='d9428888-122b-4e3c-9a12-111111111111';
const input={id,token:'fake',_honey:'','First name':'Test','Last name':'Customer','Phone number':'+1 4165550123 (Canada)',email:'test@example.com',Request:'Cookies',Date:'2027-01-05',Quantity:'2',Details:'=1+1'};
const env={TURNSTILE_SITE_KEY:'public',TURNSTILE_SECRET_KEY:'private',BACKEND_SECRET:'x'.repeat(64),APPS_SCRIPT_URL:'https://script.google.com/macros/s/fake/exec'};
const url='https://bakery.pages.dev/api/inquiry';
const request=(body=input,origin='https://bakery.pages.dev')=>new Request(url,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
test('server rejects invalid fields and bot trap',()=>{
 assert.ok(validate(input));assert.ok(validate({...input,email:''}));
 for(const patch of [{id:[id]},{email:'broken'},{Date:'2027-02-30'},{'First name':' '},{_honey:'bot'},{token:''},{Details:'x'.repeat(2001)},{'Phone number':'123'}]) assert.equal(validate({...input,...patch}),null);
});
test('gateway fails closed and exposes only public key',async()=>{
 assert.equal((await onRequest({request:new Request(url),env:{}})).status,503);
 assert.deepEqual(await (await onRequest({request:new Request(url),env})).json(),{siteKey:'public'});
 assert.equal((await onRequest({request:request(input,'https://other.example'),env})).status,403);
 assert.equal((await onRequest({request:request({...input,_honey:'spam'}),env})).status,400);
 assert.equal((await onRequest({request:request({...input,extra:'x'.repeat(17000)}),env})).status,400);
});
test('gateway checks Turnstile host/action, passes only validated fields, requires durable confirmation',async()=>{
 const original=globalThis.fetch;
 let verify={success:true,hostname:'wrong.example',action:'bakery_inquiry'},saved=true,calls=0;
 globalThis.fetch=async(u,opts)=>{
  calls++;
  if(String(u).includes('siteverify'))return Response.json(verify);
  const raw=JSON.parse(opts.body);assert.equal(raw.secret,env.BACKEND_SECRET);
  assert.deepEqual(raw.data,validate(input));assert.equal(raw.data.token,undefined);
  return Response.json({ok:true,id,saved});
 };
 try {
  assert.equal((await onRequest({request:request(),env})).status,403);assert.equal(calls,1);
  verify.hostname='bakery.pages.dev';verify.action='other';
  assert.equal((await onRequest({request:request(),env})).status,403);
  verify.action='bakery_inquiry';saved=false;
  assert.equal((await onRequest({request:request(),env})).status,502);
  saved=true;assert.deepEqual(await (await onRequest({request:request(),env})).json(),{ok:true,id});
 } finally {globalThis.fetch=original;}
});
const gas=await readFile(new URL('../backend/Code.gs',import.meta.url),'utf8');
function mockGas(){
 const rows=[],properties={SPREADSHEET_ID:'mock',SHEET_NAME:'Enquiries',NOTIFICATION_EMAIL:'owner@example.com',BACKEND_SECRET:env.BACKEND_SECRET};
 const mail=[];let failMail=false,locked=false;
 const range=(r,c,n=1,m=1)=>({
  getValues:()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>rows[r+i-1]?.[c+j-1]??'')),
  getValue:()=>rows[r-1]?.[c-1]??'',
  setValues:vs=>vs.forEach((rr,i)=>rr.forEach((v,j)=>{rows[r+i-1]??=[];rows[r+i-1][c+j-1]=v})),
  setValue:v=>{rows[r-1]??=[];rows[r-1][c-1]=v},
  createTextFinder:value=>({matchEntireCell:()=>({findNext:()=>{const i=rows.findIndex((row,i)=>i>=r-1&&row[c-1]===value);return i<0?null:{getRow:()=>i+1}}})})
 });
 const sheet={getLastRow:()=>rows.length,getRange:range,setFrozenRows:()=>{}};
 const ctx=vm.createContext({
  ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({setMimeType:()=>s})},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>properties[k],setProperties:p=>Object.assign(properties,p)})},
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush:()=>{}},
  LockService:{getScriptLock:()=>({tryLock:()=>{locked=true;return true},hasLock:()=>locked,releaseLock:()=>{locked=false}})},
  Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(alg,s)=>createHash(alg).update(s).digest(),base64EncodeWebSafe:b=>Buffer.from(b).toString('base64url'),formatDate:()=> '2026-12-22'},
  MailApp:{getRemainingDailyQuota:()=>100,sendEmail:m=>{if(failMail)throw Error('mock');mail.push(m)}}
 });
 vm.runInContext(gas,ctx);ctx.setupEnquirySheet();
 return {rows,mail,properties,fail:()=>{failMail=true},locked:()=>locked,send:(data=validate(input),secret=env.BACKEND_SECRET)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({data,secret})}}))};
}
test('Apps Script authenticates, persists literal text, deduplicates and emails only owner',()=>{
 const g=mockGas();
 assert.equal(g.send(validate(input),'bad').code,'unauthorized');assert.equal(g.rows.length,1);
 assert.equal(g.send().saved,true);assert.equal(g.rows.length,2);
 assert.equal(g.rows[1][8],"'=1+1");assert.equal(g.rows[1][4], "'+1 4165550123 (Canada)");
 assert.equal(g.rows[1][10],'SENT');assert.equal(g.mail[0].to,'owner@example.com');assert.equal(g.mail[0].replyTo,'test@example.com');
 assert.equal(g.send().saved,true);assert.equal(g.rows.length,2);assert.equal(g.mail.length,1);
 assert.equal(g.send({...validate(input),Details:'changed'}).code,'conflict');assert.equal(g.locked(),false);
});
test('Apps Script stores enquiry before mail failure, flags for review and enforces cap',()=>{
 const g=mockGas();g.fail();
 assert.equal(g.send().saved,true);assert.equal(g.rows[1][10],'NEEDS REVIEW');assert.equal(g.mail.length,0);
 g.properties.LIMIT_COUNT='70';
 assert.equal(g.send({...validate(input),id:'d9428888-122b-4e3c-9a12-222222222222'}).code,'limit');
 assert.equal(g.rows.length,2);
});
