import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile,realpath,stat} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {SUPABASE_ANON_KEY,SUPABASE_URL} from '../js/config.js';
import {CASES} from '../js/m3-jury.mjs';
import {juryGrade} from './m3-jury-grade.mjs';

const repo=await realpath(fileURLToPath(new URL('../',import.meta.url)));
const privateFile=process.env.ROOM6_KEY_FILE;
if (!privateFile) throw Error('Set ROOM6_KEY_FILE to a private key file outside the repository.');
const keyPath=await realpath(privateFile);
if (keyPath.startsWith(repo+sep)) throw Error('Keep the private key outside the repository.');
const grade=juryGrade(JSON.parse(await readFile(keyPath,'utf8')));
const port=Number(process.env.ROOM6_PORT || 8766);
const host='127.0.0.1:'+port;
const origin='http://'+host;
const mediaTypes={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg',
  '.ico':'image/x-icon','.gif':'image/gif','.woff2':'font/woff2','.json':'application/json',
};

function end(response,status,data) {
  response.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
  response.end(JSON.stringify(data));
}

async function isTeacher(authorization) {
  if (!authorization?.startsWith('Bearer ')) return false;
  const headers={apikey:SUPABASE_ANON_KEY,Authorization:authorization};
  const auth=await fetch(SUPABASE_URL+'/auth/v1/user',{headers});
  if (!auth.ok) return false;
  const {id}=await auth.json();
  if (!id) return false;
  const query=new URLSearchParams({select:'role',id:'eq.'+id});
  const profile=await fetch(SUPABASE_URL+'/rest/v1/profiles?'+query,{headers});
  return profile.ok && (await profile.json())[0]?.role==='teacher';
}

async function verify(request,response) {
  if (request.method!=='POST' || request.headers.origin!==origin) return end(response,403,{status:'unavailable'});
  const chunks=[];
  let size=0;
  for await (const chunk of request) {
    size+=chunk.length;
    if (size>12000) { end(response,413,{status:'unavailable'}); return; }
    chunks.push(chunk);
  }
  let payload;
  try { payload=JSON.parse(Buffer.concat(chunks)); }
  catch { return end(response,400,{status:'unavailable'}); }
  if (!await isTeacher(request.headers.authorization)) return end(response,403,{status:'unavailable'});
  if (!grade(payload?.draft)) return end(response,200,{status:'rejected'});
  return end(response,200,{status:'approved',receipt:{
    scope:'preview',rooms:CASES.map((_,index)=>index+1),completedAt:new Date().toISOString(),
  }});
}

createServer(async(request,response)=>{
  try {
    if (request.headers.host!==host) return end(response,403,{status:'unavailable'});
    const path=decodeURIComponent(new URL(request.url,origin).pathname);
    if (path==='/__room6_preview/verify') return await verify(request,response);
    if (!['GET','HEAD'].includes(request.method)) return end(response,405,{status:'unavailable'});
    const served=path==='/'?'/index.html':path;
    if (!/^\/(?:[\w-]+\.html|(?:assets|js)\/[\w./-]+)$/.test(served) ||
        served.split('/').some(name=>name.startsWith('.'))) return end(response,404,{status:'unavailable'});
    const file=await realpath(resolve(repo,'.'+served));
    const type=mediaTypes[extname(file)];
    if (!file.startsWith(repo+sep) || file===keyPath || !type || !(await stat(file)).isFile()) {
      return end(response,404,{status:'unavailable'});
    }
    response.writeHead(200,{'Content-Type':type,'X-Content-Type-Options':'nosniff'});
    if (request.method==='HEAD') response.end();
    else createReadStream(file).on('error',()=>response.destroy()).pipe(response);
  } catch (error) {
    if (!response.headersSent) end(response,error.code==='ENOENT'?404:503,{status:'unavailable'});
  }
}).listen(port,'127.0.0.1',()=>{
  console.log(origin+'/berlingo-areto-sekretua.html?preview=1&station=jury');
});
