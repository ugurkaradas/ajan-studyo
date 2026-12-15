const {chromium}=require(process.env.TEMP+'/ofischeck/node_modules/playwright-core')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>console.log(m.text().slice(0,240)))
await p.route('**/living.js',async route=>{let s=await (await route.fetch()).text();await route.fulfill({contentType:'text/javascript',body:s.replace('elapsed+=Math.min(.1,(now-last)/1000)','elapsed+=window.inc||0;window.inc=0').replace('gpu.render(scene,camera)','gpu.render(scene,camera);window.frame=elapsed')})})
await p.goto('http://127.0.0.1:4187/')
await p.waitForFunction(()=>window.frame===0||window.renderFailed,null,{timeout:12000})
async function snap(n,step){await p.evaluate(step=>window.inc=step,step);await p.waitForFunction(()=>!window.inc);await p.screenshot({path:n+'.png'});console.log(n,await p.evaluate(()=>window.liveRoom.status(1)))}
await snap('desk',0);await snap('start',3.1);await snap('walking',3.7);await snap('drink',5.6);await snap('done',14);await p.click('#meeting');await p.click('.white');await snap('call',.2);await snap('atTable',19);await p.click('#meeting');await p.click('.white');await snap('return',22)
}finally{await b.close()}})()

