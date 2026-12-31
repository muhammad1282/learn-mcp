import {createServer} from "node:http";
import {readFileSync} from "node:fs";
const html=readFileSync("dist/widget.html");
const page=`<iframe src="/widget" width="100%" height="750"></iframe><script>
const frame=document.querySelector('iframe');
addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||e.origin!==location.origin)return;
 const {method,id}=e.data;
 const send=data=>frame.contentWindow.postMessage({jsonrpc:'2.0',...data},location.origin);
 if(method==='ui/initialize')send({id,result:{protocolVersion:e.data.params.protocolVersion,hostContext:{theme:'light'},hostCapabilities:{},hostInfo:{name:'fixture',version:'1'}}});
 if(method==='ui/notifications/initialized')send({method:'ui/notifications/tool-result',params:{content:[],structuredContent:{screen:'orders',rows:[60,8,125,24,24].map((amount,i)=>({amount,id:'test-'+i}))}}});
});
</script>`;
const server=createServer((req,res)=>{res.setHeader("Content-Type","text/html; charset=utf-8");res.end(req.url==="/widget"?html:page)});
server.listen(45220,"127.0.0.1");
setTimeout(()=>server.close(),600000).unref();
