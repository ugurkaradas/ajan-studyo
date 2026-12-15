import {produce} from './production.mjs'
import http from 'node:http'
import {readFileSync,existsSync,createReadStream,statSync} from 'node:fs'
import {join} from 'node:path'
const home=process.env.LOCALAPPDATA
async function online(port){
 try{
 const response=await fetch('http://127.0.0.1:'+port+'/system_stats',{signal:AbortSignal.timeout(1600)})
 return (await response.json()).system ? port : null
 }catch{return null}
}
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/produce')return produce(req,res,online)
 if(req.url==='/status'){
 const ports=await Promise.all([8000,8188].map(online))
 res.setHeader('Content-Type','application/json')
 return res.end(JSON.stringify({hermes:existsSync(join(home||'.','hermes','bin','hermes.exe')),comfy:ports.find(Boolean)||null}))
 }
 if(/^\/(?:studio-[1-4]\.mp4|studio3\.png|simulation\.html|mimari\.html|mimari\.js|three\.min\.js|GLTFLoader\.js|living\.js|ultra-hud\.js|live\/(?:actors\.json|motion\.json|pet\.glb|(?:room|wing)\.jpg|depth\.bin|(?:manuel|nathan|sophia)\.(?:json|bin|jpg)))$/.test(req.url)){
 const file=new URL('.'+req.url,import.meta.url)
 if(!existsSync(file)){res.writeHead(404);return res.end()}
 const size=statSync(file).size
 const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
 const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
 if(start>end){res.writeHead(416);return res.end()}
 res.setHeader('Content-Type',({mp4:'video/mp4',png:'image/png',jpg:'image/jpeg',json:'application/json',js:'text/javascript',bin:'application/octet-stream',glb:'model/gltf-binary',html:'text/html; charset=utf-8'})[req.url.split('.').pop()])
 res.setHeader('Accept-Ranges','bytes')
 res.setHeader('Content-Length',end-start+1)
 if(range){res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)}
 const stream=createReadStream(file,{start,end})
 res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);return
 }
 if(req.url==='/eski'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(readFileSync(new URL('./index.html',import.meta.url)))}
 if(req.url!=='/'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end(readFileSync(new URL('./mimari.html',import.meta.url)))
}).listen(4187,'127.0.0.1')

