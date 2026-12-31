import assert from 'node:assert/strict';
import { readFileSync,readdirSync } from 'node:fs';
const steps=readdirSync('.').filter(x=>/^step-(0[1-9]|1\d|2[01])-/.test(x)).sort();
assert.equal(steps.length,21);
async function check(folder){
 const n=folder.slice(5,7);
 const url=readFileSync(folder+'/NOTES.md','utf8').split(/\r?\n/)[0].trim();
 assert.equal(url,'https://learn-mcp-step-'+n+'.umar050710.workers.dev/mcp');
 const options={redirect:'error',signal:AbortSignal.timeout(20000)};
 const res=await fetch(url,{...options,method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'submission-smoke',version:'1'}}})});
 if(+n<=3){
   assert.equal(res.status,200);
   assert.match(await res.text(),/"serverInfo"/);
 }else{
   assert.equal(res.status,401);
   const meta=await fetch(new URL('/.well-known/oauth-protected-resource/mcp',url),options);
   assert.equal(meta.status,200);
   assert.equal((await meta.json()).resource,url);
 }
 console.log(n,'PASS',res.status);
}
for(let i=0;i<steps.length;i+=4)await Promise.all(steps.slice(i,i+4).map(async folder=>{
 try{await check(folder)}catch(e){console.error(folder,e.cause?.code||e.message);process.exitCode=1}
}));
