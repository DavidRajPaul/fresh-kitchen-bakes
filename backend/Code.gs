// Install in the owner's Apps Script project, never in the public site.
const HEADERS = ['Timestamp','Enquiry ID','Customer Name','Email','Phone','Product','Quantity','Required Date','Message','Status','Email Status','Payload Hash'];
const LIMIT = 70;
const SIZES = {'First name':80,'Last name':80,'Phone number':100,email:254,Request:120,Date:10,Quantity:100,Details:2000};
function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
function props_() { return PropertiesService.getScriptProperties(); }
function sheet_() {
  const p=props_();
  const sheet=SpreadsheetApp.openById(p.getProperty('SPREADSHEET_ID')).getSheetByName(p.getProperty('SHEET_NAME') || 'Enquiries');
  if (!sheet) throw Error('Missing enquiry tab');
  return sheet;
}
function equal_(a,b) {
  if (typeof a!=='string' || typeof b!=='string' || a.length!==b.length) return false;
  let diff=0;
  for(let i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function clean_(d) {
  if (!d || typeof d!=='object' || typeof d.id!=='string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(d.id)) return null;
  const data={id:d.id};
  for(const key of Object.keys(SIZES)) {
    if(typeof d[key]!=='string' || d[key].length>SIZES[key] || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(d[key])) return null;
    data[key]=d[key].trim();
  }
  if(!data['First name'] || !data['Last name'] || !data.Request ||
     !/^\+[1-9]\d{0,3} \d{5,14} \([^()\r\n]{1,70}\)$/.test(data['Phone number']) ||
     data['Phone number'].split(' (')[0].replace(/\D/g,'').length>15 ||
     (data.email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email))) return null;
  if(data.Date && (!/^\d{4}-\d{2}-\d{2}$/.test(data.Date) || isNaN(Date.parse(data.Date)) ||
    new Date(data.Date).toISOString().slice(0,10)!==data.Date)) return null;
  return data;
}
// Escape spreadsheet formulas and preserve leading + and zeroes.
function literal_(value) { return "'" + String(value || ''); }
function digest_(data) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(data),Utilities.Charset.UTF_8));
}
function headersOk_(s) { return s.getRange(1,1,1,HEADERS.length).getValues()[0].every((h,i)=>h===HEADERS[i]); }
// Run once from the editor (not from the public endpoint). Safe on an empty or correctly headed sheet.
function setupEnquirySheet() {
  const s=sheet_(),p=props_();
  if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(p.getProperty('NOTIFICATION_EMAIL')||'') ||
     (p.getProperty('BACKEND_SECRET')||'').length<32) throw Error('Set notification email and secret first');
  if(s.getLastRow()===0) s.getRange(1,1,1,HEADERS.length).setValues([HEADERS]);
  else if(!headersOk_(s)) {
    const old=s.getLastRow()===1 && s.getRange(1,1,1,11).getValues()[0].every((h,i)=>h===HEADERS[i]) && !s.getRange('L1').getValue();
    if(!old) throw Error('Unexpected headers: use a new empty Enquiries tab');
    s.getRange('L1').setValue(HEADERS[11]);
  }
  s.setFrozenRows(1);
  // Check mail permission without sending a message.
  MailApp.getRemainingDailyQuota();
}
function doPost(e) {
  let lock;
  try {
    if(!e || !e.postData || e.postData.contents.length>16384) return json_({ok:false,code:'invalid'});
    const raw=JSON.parse(e.postData.contents),p=props_(),secret=p.getProperty('BACKEND_SECRET')||'';
    if(secret.length<32 || !equal_(raw.secret,secret)) return json_({ok:false,code:'unauthorized'});
    const d=clean_(raw.data);
    if(!d) return json_({ok:false,code:'invalid'});
    const recipient=p.getProperty('NOTIFICATION_EMAIL')||'';
    if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(recipient)) return json_({ok:false,code:'not_configured'});
    lock=LockService.getScriptLock();
    if(!lock.tryLock(8000)) return json_({ok:false,code:'busy'});
    const s=sheet_();
    if(!headersOk_(s)) return json_({ok:false,code:'not_configured'});
    const last=s.getLastRow(),hash=digest_(d);
    const existing=last>1?s.getRange(2,2,last-1,1).createTextFinder(d.id).matchEntireCell(true).findNext():null;
    if(existing) {
      if(s.getRange(existing.getRow(),12).getValue()!==hash) return json_({ok:false,code:'conflict'});
      return json_({ok:true,id:d.id,saved:true});
    }
    const day=Utilities.formatDate(new Date(),'America/Toronto','yyyy-MM-dd');
    const count=p.getProperty('LIMIT_DAY')===day?Number(p.getProperty('LIMIT_COUNT')||0):0;
    if(count>=LIMIT) return json_({ok:false,code:'limit'});
    // Reserve before writing, conservatively counting a failed write toward the daily cap.
    p.setProperties({LIMIT_DAY:day,LIMIT_COUNT:String(count+1)});
    const row=last+1;
    s.getRange(row,1,1,12).setValues([[new Date(),d.id,literal_(d['First name']+' '+d['Last name']),
      literal_(d.email),literal_(d['Phone number']),literal_(d.Request),literal_(d.Quantity),
      literal_(d.Date),literal_(d.Details),'NEW','PENDING',hash]]);
    SpreadsheetApp.flush();
    // Durable record first. If mail fails, keep the enquiry and flag it for owner's review.
    try {
      if(MailApp.getRemainingDailyQuota()<1) throw Error('quota');
      const message='New Fresh Kitchen Bakes enquiry\nReference: '+d.id+'\n\n'+
        Object.keys(SIZES).map(k=>k+': '+d[k]).join('\n')+'\n\nReview in your private enquiry sheet.';
      const mail={to:recipient,subject:'Fresh Kitchen Bakes: new enquiry '+d.id,body:message,name:'Fresh Kitchen Bakes'};
      if(d.email) mail.replyTo=d.email;
      MailApp.sendEmail(mail);
    } catch(err) {
      s.getRange(row,11).setValue('NEEDS REVIEW');
      SpreadsheetApp.flush();
      return json_({ok:true,id:d.id,saved:true});
    }
    s.getRange(row,11).setValue('SENT');
    SpreadsheetApp.flush();
    return json_({ok:true,id:d.id,saved:true});
  } catch(err) {
    // Never log customer data, raw request or credentials.
    return json_({ok:false,code:'unconfirmed'});
  } finally { if(lock && lock.hasLock()) lock.releaseLock(); }
}
