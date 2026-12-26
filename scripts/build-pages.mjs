// Same allowlisted build and Worker entry point as the existing production ZIP.
import './build.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const gateway=await readFile(new URL('../functions/api/inquiry.js',import.meta.url),'utf8');
await writeFile(new URL('../dist/_worker.js',import.meta.url), `${gateway}\nexport default {\n  fetch(request, env) {\n    if (new URL(request.url).pathname === '/api/inquiry') return onRequest({request,env});\n    return env.ASSETS.fetch(request);\n  }\n};\n`);
