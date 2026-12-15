import {spawn} from 'node:child_process'
import {join} from 'node:path'
const node=(class_type,inputs)=>({class_type,inputs})
export function graph(text){
 return {
  1:node('UNETLoader',{unet_name:'z_image_turbo_bf16.safetensors',weight_dtype:'default'}),
  2:node('CLIPLoader',{clip_name:'qwen_3_4b.safetensors',type:'lumina2'}),
  3:node('VAELoader',{vae_name:'ae.safetensors'}),
  4:node('CLIPTextEncode',{clip:['2',0],text}),
  5:node('ConditioningZeroOut',{conditioning:['4',0]}),
  6:node('EmptySD3LatentImage',{width:1024,height:576,batch_size:1}),
  7:node('ModelSamplingAuraFlow',{model:['1',0],shift:3}),
  8:node('KSampler',{model:['7',0],positive:['4',0],negative:['5',0],latent_image:['6',0],steps:9,cfg:1,seed:Math.floor(Math.random()*1e10),sampler_name:'euler',scheduler:'simple',denoise:1}),
  9:node('VAEDecode',{samples:['8',0],vae:['3',0]}),
  10:node('SaveImage',{images:['9',0],filename_prefix:'Atlas/Studio'})
 }
}
let busy=false
async function draft(text){
 if(busy)throw Error('Hermes meşgul')
 busy=true
 try{return await new Promise((resolve,reject)=>{
 const p=spawn(join(process.env.LOCALAPPDATA,'hermes','bin','hermes.exe'),['chat','--query-file','-','--oneshot','-Q','--ignore-rules','-t','clarify','--max-turns','1','--run-budget','110'],{windowsHide:true,timeout:130000,env:{...process.env,PYTHONIOENCODING:'utf-8'}})
 let out=''
 p.stdout.setEncoding('utf8').on('data',s=>out+=s)
 p.stderr.resume();p.on('error',()=>reject(Error('Hermes başlatılamadı')))
 p.on('close',c=>c===0&&out.trim()?resolve({text:out.trim().slice(-16000)}):reject(Error('Hermes yanıt vermedi. Model bağlantısını kontrol et.')))
 p.stdin.on('error',()=>{});p.stdin.end('Sen çok yönlü bir teknoloji, SaaS (E-Ticaret, ERP, CRM), sosyal medya, YouTube ve finans şirketinin uzman ajanısın. İstenen dilde (varsayılan Türkçe), net, uygulanabilir ve profesyonel bir taslak/yanıt üret. Araç kullanma. Görev: '+text)
 })}finally{busy=false}
}
export async function produce(req,res,online){
 res.setHeader('Content-Type','application/json')
 if(req.method!=='POST'||req.headers.host!=='127.0.0.1:4187'||req.headers.origin!=='http://127.0.0.1:4187'||req.headers['content-type']!=='application/json'){res.writeHead(403);return res.end('{}')}
 try{
 let raw=''
 req.setEncoding('utf8')
 for await(const s of req){raw+=s;if(raw.length>4000)throw Error('Metin çok uzun')}
 const {mode,text,id}=JSON.parse(raw)
 if(mode!=='check'&&(typeof text!=='string'||!text.trim()))throw Error('Görev metni gerekli')
 if(mode==='draft')return res.end(JSON.stringify(await draft(text)))
 const port=await online(8188)||await online(8000)
 if(!port)throw Error('ComfyUI çevrimdışı')
 const base='http://127.0.0.1:'+port
 if(mode==='image'){
 const r=await fetch(base+'/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:graph(text)})})
 const data=await r.json()
 if(!data.prompt_id)throw Error('Z-Image iş akışı kabul edilmedi')
 return res.end(JSON.stringify({id:data.prompt_id}))
 }
 if(mode==='check'&&/^[a-f0-9-]{36}$/.test(id)){
 const job=(await (await fetch(base+'/history/'+id)).json())[id]
 if(job?.status?.status_str==='error')throw Error('Görsel üretimi başarısız')
 const img=job?.outputs?.[10]?.images?.[0]
 return res.end(JSON.stringify({url:img?base+'/view?'+new URLSearchParams(img):null}))
 }
 throw Error('Geçersiz istek')
 }catch(e){res.writeHead(400);res.end(JSON.stringify({error:e.message}))}
}
