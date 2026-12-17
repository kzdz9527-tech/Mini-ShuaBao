import { build } from 'esbuild'
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs'
const result=await build({entryPoints:['main.js'],bundle:true,minify:true,write:false})
const doc=readFileSync('page.html','utf8').replace('BUNDLE_HERE',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
mkdirSync('C:/Mini Lol/starglade-astra',{recursive:true})
writeFileSync('C:/Mini Lol/starglade-astra/index2.html',doc)
