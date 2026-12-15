const {chromium}=require(process.env.TEMP+'/ofischeck/node_modules/playwright-core'),fs=require('fs')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log(e.message))
await p.route('**/living.js',async route=>{const s=await (await route.fetch()).text()
await route.fulfill({contentType:'text/javascript',body:s.replace("gpu.render(scene,camera)","window.crew=crew").replace('1728,972','1152,648').replace('requestAnimationFrame(tick)','').replace('elapsed+=Math.min(.1,(now-last)/1000)','elapsed+=window.delta||0').replace('window.liveRoom=api;', 'window.liveRoom=api;window.nextFrame=dt=>{window.delta=dt;tick(last+50);return 1};')})})
await p.goto('http://127.0.0.1:4187/')
await p.waitForFunction(()=>window.liveRoom)
console.log(await p.evaluate(()=>{
liveRoom.toggle()
const results=[]
for(const i of liveRoom.eligible){
 if(liveRoom.status(i))continue
 liveRoom.request(i);const states=new Set()
 for(let j=0;j<300;j++){nextFrame(.25);states.add(liveRoom.status(i));if(!liveRoom.status(i))break}
 const a=crew[i]
 if(!states.has('Kahve molası')||liveRoom.status(i)||Math.hypot(a.x-a.root.position.x,a.z-a.root.position.z)>.01)throw Error('route '+i)
 results.push(i)
}
return results
}))
}finally{await b.close()}})()


