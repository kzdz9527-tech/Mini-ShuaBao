import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const output='C:/Mini Lol/starglade-astra'
mkdirSync(output+'/ashwake-previews',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 page.on('console',msg=>console.log(msg.text().slice(0,900)))
 page.on('pageerror',error=>console.log(error.message))
 await page.goto(pathToFileURL(output+'/index2.html').href,{timeout:60000})
 await page.waitForSelector('#load[hidden]',{state:'attached',timeout:60000})
 async function capture(name){
  await page.screenshot({path:output+'/ashwake-previews/'+name+'.jpg',quality:95,timeout:60000})
  console.log(name)
 }
 await capture('overview')
 for(const name of process.argv.slice(2)){
  if(name==='自由移动'){
   await page.mouse.move(700,570)
   for(let step=0;step<3;step++)await page.mouse.wheel(0,-180)
   await page.keyboard.down('d')
   await page.keyboard.down('w')
   await page.waitForTimeout(450)
   await page.keyboard.up('w')
   await page.keyboard.up('d')
   await page.mouse.move(780,500)
   await page.mouse.down()
   await page.mouse.move(1000,620,{steps:10})
   await page.mouse.up()
   if(await page.locator('nav button[aria-pressed="true"]').count())throw new Error('Free camera did not release its preset')
  }else if(name==='前庭俯瞰'){
   await page.mouse.move(960,610)
   for(let step=0;step<4;step++)await page.mouse.wheel(0,-180)
   await page.mouse.move(10,660)
  }else if(name==='玫瑰窗残迹'){
   await page.mouse.move(960,222)
   for(let step=0;step<2;step++)await page.mouse.wheel(0,-180)
   await page.mouse.move(10,660)
  }else await (name==='探索图层'?page:page.locator('nav')).getByRole('button',{name,exact:true}).click({timeout:60000})
  await page.waitForFunction(()=>new Promise(resolve=>{
   let frames=0
   function wait(){if(++frames>9)resolve(true);else requestAnimationFrame(wait)}
   wait()
  }),null,{timeout:90000})
  await page.waitForTimeout(1100)
  await capture(name)
 }
}finally{await browser.close()}
