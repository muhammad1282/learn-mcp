import {createServer} from "node:http";
import {spawn} from "node:child_process";
import {readdirSync} from "node:fs";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
const base="http://127.0.0.1:4499", key=randomUUID();
const folders=readdirSync(import.meta.dirname).filter(x=>/^step-\d\d-[a-z0-9-]+$/.test(x)).sort();
const repo="https://github.com/muhammad1282/learn-mcp/tree/grading-review/";
const live="https://learn-mcp-step-21.umar050710.workers.dev";
let active, busy=false;
const page=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Rehearsal • Instructor demo</title>
<style>body{margin:5vh auto;padding:0 5%;max-width:900px;background:#f6f7fb;color:#19243e;font:16px/1.5 system-ui}header{background:#20264c;color:white;padding:26px;border-radius:18px}header a{color:#aaf1da;margin-right:18px}h1{margin:0}article{display:flex;align-items:center;gap:18px;padding:14px;border-bottom:1px solid #dae0ef;background:white;flex-wrap:wrap}strong{flex:1;min-width:180px}a{color:#4438a1}button{border:none;background:#5043b6;color:white;padding:10px;border-radius:7px;cursor:pointer}form{margin:0}small{color:#52617c}b{color:#6656bd}</style>
<header>STEP 21 · PRODUCTION<h1>Rehearsal</h1><p>Open the team dashboard in a connected chat. Ask “Use Rehearsal to open my team dashboard.” Check the connector URL before identifying the environment.</p>
<a href="${live}/health">Live health</a><a href="https://github.com/muhammad1282/learn-mcp/actions/runs/51652809131">Release log</a><a href="${repo}step-21-capstone-mcp-app">Source & staging screenshots</a></header>
<h2>Stockroom practice</h2><p>Open a local exercise to run it with fictional data. Switching exercises resets the previous local session. For staff sign-in choose Alex and Cedar where available. Your first launch may take a few seconds.</p>
${folders.slice(0,21).map(f=>{const id=f.slice(5,7),n=Number(id);return `<article><b>${id}</b><strong>${f.slice(8).replaceAll("-"," ")}</strong><small>${n===0?"Setup":n<=4?"Hosted MCP":"Local simulation"}</small><a href="${repo+f}/NOTES.md">Notes</a>${n>=2?`<form action="/start/${id}" method=post><input type=hidden name=key value="${key}"><button>Open local</button></form>`:n===1?`<a href="${repo+f}/claude.png">Claude example</a>`:""}</article>`}).join("")}
<h2>Exam preparation</h2><p>Steps 22–24 require personal practice and recorded results. This demonstration does not certify completion.</p>`;
createServer(async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  if(req.headers.host!==new URL(base).host)return res.writeHead(403).end();
  if(req.method==="GET"&&req.url==="/")return res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}).end(page);
  const id=req.url.match(/^\/start\/(0[2-9]|1\d|20)$/)?.[1];
  if(!id||req.method!=="POST"||req.headers.origin!==base)return res.writeHead(403).end();
  let body="";
  for await(const part of req){body+=part;if(body.length>100)return res.writeHead(413).end()}
  if(body!=="key="+key)return res.writeHead(403).end();
  if(busy)return res.writeHead(409).end("Another exercise is starting. Go back and retry.");
  busy=true;
  try{
    if(active?.id!==id||active.child.exitCode!==null){
      active?.child.kill();
      const cwd=join(import.meta.dirname,folders.find(f=>f.startsWith("step-"+id+"-")));
      const child=spawn(process.execPath,["local/server.mjs"],{cwd,windowsHide:true,stdio:["ignore","pipe","inherit"],env:{...process.env,STOCKROOM_STAGE:"local"}});
      active={id,child};
      await new Promise((resolve,reject)=>{
        const t=setTimeout(()=>{child.kill();reject()},45000);
        child.stdout.on("data",data=>{if(String(data).includes("running at")){clearTimeout(t);resolve()}});
        child.once("exit",()=>{clearTimeout(t);reject()});
        child.once("error",()=>{clearTimeout(t);reject()});
      });
    }
    res.writeHead(303,{Location:"http://127.0.0.1:45"+id+"/"}).end();
  }catch{active=undefined;res.writeHead(503).end("Exercise unavailable. Check dependencies and port, then retry.")}
  finally{busy=false}
}).on("error", async error => {
  if (error.code === "EADDRINUSE") {
    try {
      const response = await fetch(base, {
        redirect: "error",
        signal: AbortSignal.timeout(2500),
      });
      const html = await response.text();
      if (response.ok && html.includes("<title>Rehearsal • Instructor demo</title>") &&
          html.includes('action="/start/20"')) {
        console.log("Instructor demo already running. Open " + base);
        return;
      }
    } catch {
      // Leave an unknown listener untouched.
    }
    console.error("Port 4499 is busy. Could not verify the instructor demo. Close the app using this port and retry.");
  } else {
    console.error("Could not start instructor demo:", error.message);
  }
  process.exitCode = 1;
}).listen(4499,"127.0.0.1",()=>console.log(base));
process.on("exit",()=>active?.child.kill());
process.once("SIGINT",()=>process.exit());
process.once("SIGTERM",()=>process.exit());
