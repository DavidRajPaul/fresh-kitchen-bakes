// Explicit public allowlist: never publish backend, documentation, test files or secrets.
import {readdir,rm,mkdir,copyFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url), dist=new URL('dist/',root);
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for (const item of await readdir(root,{withFileTypes:true})) {
  if(item.isFile() && (/^[a-z0-9]+\.webp$/i.test(item.name)||/^\d+\.ttf$/.test(item.name)||
      ['index.html','privacy.html','app.js','style.css','baker-counter.js','baker-counter.css','kitchen3d.js','kitchen-ui.js','first-visit.js','kitchen.css','baker-handwriting.woff','baker-handwriting-license.txt','favicon.svg','social-preview.jpg','robots.txt','sitemap.xml','google6a569b256a5bbe05.html','dmsans-license.txt','dmserifdisplay-license.txt'].includes(item.name))) {
    await copyFile(new URL(item.name,root),new URL(item.name,dist));
  }
}
// 3D baker: only the runtime, the model and their licences; the source in tools/ stays private.
await mkdir(new URL('assets/baker/',dist),{recursive:true});
for(const name of ['baker-3d.js','baker.glb','three-license.txt'])await copyFile(new URL('assets/baker/'+name,root),new URL('assets/baker/'+name,dist));
await writeFile(new URL('_routes.json',dist),JSON.stringify({version:1,include:['/api/inquiry'],exclude:[]}));
await writeFile(new URL('_headers',dist), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n');
