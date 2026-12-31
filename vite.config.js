import fs from 'node:fs'
import sharp from 'sharp'
export default {base:'./',build:{rollupOptions:{output:{manualChunks:{phaser:['phaser']}}}},plugins:[{name:'offline',async buildStart(){
fs.mkdirSync('public',{recursive:true})
await sharp('salon.png').resize(850).webp({quality:86}).toFile('public/salon.webp')
for(const n of [192,512])await sharp('icon.svg').resize(n).png().toFile('public/'+n+'.png')
},closeBundle(){
if(!fs.existsSync('dist/index.html'))return
const files=fs.readdirSync('dist',{recursive:true}).filter(p=>fs.statSync('dist/'+p).isFile()&&p!='sw.js').map(p=>'./'+p.replaceAll('\\','/'))
fs.writeFileSync('dist/sw.js',"const files="+JSON.stringify([...files,'./'])+",key='beauty-"+Date.now()+"';"+fs.readFileSync('worker.js','utf8'))
}}]}