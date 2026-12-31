import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const html=read('index.html'),app=read('app.js'),css=read('baker-counter.css'),controller=read('baker-counter.js'),build=read('scripts/build.mjs');
test('one existing form, one endpoint, one challenge and all entrypoints share it',()=>{
 assert.equal((html.match(/<form method="post">/g)||[]).length,1);
 for(const id of ['formBox','inquiryChallenge','sendInquiry','inquirySuccess','bakerCharacter'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
 assert.match(app,/new URL\('api\/inquiry',document\.baseURI\)/);
 assert.match(app,/response\.ok&&result\.ok===true&&result\.id===id/);
 assert.match(app,/bakerCounter\?\.sending\(\)/);assert.match(app,/bakerCounter\?\.success\(\)/);
 assert.match(app,/bakerCounter\?\.error\(\)/);
});
test('presentation uses no network, storage, or enquiry values in renderer',()=>{
 assert.doesNotMatch(controller,/\b(fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon)\b/);
 assert.match(controller,/render\(state,time,progress,reduced\)/);
 assert.match(css,/prefers-reduced-motion/);
 assert.match(css,/data-keyboard/);
});
test('production asset allowlist includes character and licensed local handwriting font',()=>{
 for(const name of ['baker-counter.js','baker-counter.css','baker-handwriting.woff','baker-handwriting-license.txt'])assert.ok(build.includes("'"+name+"'"));
 assert.match(html,/baker-counter\.js[\s\S]+app\.js/);
});
