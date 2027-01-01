const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
module.exports=async(dir,fn)=>{const s=http.createServer((q,r)=>{const p=dir+q.url.split('?')[0];if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<body><script src="v.bundle.js"></script>')}fs.existsSync(p)?r.end(fs.readFileSync(p)):(r.statusCode=404,r.end())}).listen(0);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('console',m=>console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${s.address().port}/`);const save=async(n,u)=>fs.writeFileSync(n,Buffer.from(u.split(',')[1],'base64'));try{await fn(p,save)}finally{await b.close();s.close()}};
