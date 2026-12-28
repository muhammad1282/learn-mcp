import {execFileSync} from "node:child_process";
import {setTimeout as wait} from "node:timers/promises";
import {fileURLToPath} from "node:url";
const name = "learn-mcp-step-18-rollback-lab";
const origin = "https://" + name + ".umar050710.workers.dev";
const previous = "f8172c7a-59d7-467c-adb8-8d00716918be";
const current = "065a0086-ac19-4d4f-a86a-f7c98050c3e7";
async function verify(id) {
  const expected = id === current ? "reading at night" : null;
  for(let attempt=0;attempt<15;attempt++) {
    const res=await fetch(origin+"/probe?check="+crypto.randomUUID(),{redirect:"error",signal:AbortSignal.timeout(10000)});
    if(res.ok && (await res.json()).phrase===expected){
      console.log("verified",id,expected);
      return;
    }
    await wait(2000);
  }
  throw Error("Probe mismatch for "+id);
}
async function route(id) {
  execFileSync(process.execPath,["../node_modules/cf/bin/cf","workers","deployments","create","--worker",name,
    "--strategy","percentage","--versions",JSON.stringify([{version_id:id,percentage:100}])],
    {cwd:fileURLToPath(new URL(".",import.meta.url)),timeout:60000});
  await verify(id);
}
if(process.argv[2]==="--exercise") {
  await route(current);
  try { await route(previous); } finally { await route(current); }
} else await verify(current);
