import fs from 'node:fs'
import sharp from 'sharp'
const root='android/app/src/main/'
function edit(path,fn){fs.writeFileSync(path,fn(fs.readFileSync(path,'utf8')))}
edit(root+'AndroidManifest.xml',s=>s.replace('<activity','<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="'+(process.env.ADMOB_APP_ID||'ca-app-pub-3940256099942544~3347511713')+'"/><activity android:screenOrientation="portrait"'))
edit('android/app/build.gradle',s=>s.replace(/versionCode 1\b/,'versionCode '+(process.env.GITHUB_RUN_NUMBER||1)).replace(/versionName "1.0"/,'versionName "1.0.'+(process.env.GITHUB_RUN_NUMBER||1)+'"'))
for(const f of fs.readdirSync(root+'res',{recursive:true})){
if(!/ic_launcher.*png$|splash.png$/.test(f))continue
const path=root+'res/'+f
const {width,height}=await sharp(path).metadata()
await sharp('icon.svg').resize(width,height,{fit:f.includes('splash')?'contain':'cover',background:'#ffe0eb'}).png().toFile(path)
}