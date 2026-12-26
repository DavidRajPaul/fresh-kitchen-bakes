import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const app=read('app.js'),html=read('index.html'),privacy=read('privacy.html');
const phone=vm.runInNewContext(app.slice(app.indexOf('const callingCodes='),app.indexOf('for(const [label,iso]'))+';normalizePhone');
test('Canada-first phone normalizer accepts local and international numbers',()=>{
 const cases=[['905 555 0123','CA','+1 9055550123 (Canada)'],['+1 (416) 555-0123','CA','+1 4165550123 (Canada)'],['212-555-0123','US','+1 2125550123 (United States)'],['+91 98765 43210','CA','+91 9876543210 (International)'],['+44 7700 900123','OTHER','+44 7700900123 (International)'],['+1 2465550123','OTHER','+1 2465550123 (International)']];
 for(const [raw,region,expected] of cases) assert.equal(phone(raw,region)?.formatted,expected);
 for(const [raw,region] of [['123','CA'],['90555501234','CA'],['9876543210','OTHER'],['+999 123456789','OTHER'],['+1 9055550123 abc','CA']])assert.equal(phone(raw,region),null);
 assert.match(app,/\['Other \/ international','OTHER'\]/);
});
test('public launch uses one form, error-only email help, and a city-level address',()=>{
 assert.doesNotMatch(html,/wixsite\.com|San Remo|L9C 5N4/i);
 assert.doesNotMatch(app,/original inquiry form/i);
 assert.doesNotMatch(privacy,/original Wix form/i);
 assert.match(html,/id="inquiryFallback"[^>]*hidden/);
 assert.match(html,/Hamilton, Ontario, Canada/);
 assert.match(app,/inquiryFallback\.hidden=!offerContact/);
 assert.match(app,/groups\.map\(\(\[title\]\)=>title\)/);
});
test('SEO assets and canonical URL are included in the production build',()=>{
 assert.match(html,/<meta name="robots" content="index, follow">/);
 assert.match(html,/<link rel="canonical" href="https:\/\/fresh-kitchen-bakes\.pages\.dev\/">/);
 assert.match(html,/og:image[^>]*social-preview\.jpg/);
 assert.match(read('robots.txt'),/Sitemap: https:\/\/fresh-kitchen-bakes\.pages\.dev\/sitemap\.xml/);
 assert.match(read('sitemap.xml'),/<loc>https:\/\/fresh-kitchen-bakes\.pages\.dev\/<\/loc>/);
 for(const p of ['robots.txt','sitemap.xml','favicon.svg','social-preview.jpg'])assert.ok(read('scripts/build.mjs').includes("'"+p+"'"));
});
