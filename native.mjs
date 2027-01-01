import fs from 'node:fs'
import sharp from 'sharp'
const prodApp='ca-app-pub-5016396775817197~3611639884'
const prodUnit='ca-app-pub-5016396775817197/2612584680'
const testApp='ca-app-pub-3940256099942544~3347511713'
const testUnit='ca-app-pub-3940256099942544/5224354917'
const root='android/app/src/main/'
function edit(path,fn){fs.writeFileSync(path,fn(fs.readFileSync(path,'utf8')))}
edit(root+'AndroidManifest.xml',s=>s.replace('<activity','<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${studioAppId}"/><activity android:screenOrientation="portrait"'))
edit('android/app/build.gradle',s=>s.replace(/versionCode 1\b/,'versionCode '+(process.env.GITHUB_RUN_NUMBER||1)).replace(/versionName "1.0"/,'versionName "1.0.'+(process.env.GITHUB_RUN_NUMBER||1)+'"'))
for(const f of fs.readdirSync(root+'res',{recursive:true})){
if(!/ic_launcher.*png$|splash.png$/.test(f))continue
const path=root+'res/'+f
const {width,height}=await sharp(path).metadata()
await sharp('icon.svg').resize(width,height,{fit:f.includes('splash')?'contain':'cover',background:'#ffe0eb'}).png().toFile(path)
}
const java=root+'java/br/com/ilustre/beautystudio/'
fs.copyFileSync('DollVoice.java',java+'DollVoice.java')
edit(java+'MainActivity.java',s=>s.replace('extends BridgeActivity {',`extends BridgeActivity {
 @Override public void onCreate(android.os.Bundle state){
  registerPlugin(StudioAds.class);
  registerPlugin(DollVoice.class);
  super.onCreate(state);
 }`))
edit(root+'AndroidManifest.xml',s=>s.replace('<application', '<queries><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent><intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent></queries><application'))

fs.copyFileSync('StudioAds.java',java+'StudioAds.java')
fs.appendFileSync('android/app/build.gradle',`
android {
 buildFeatures { buildConfig true }
 buildTypes {
  debug {
    manifestPlaceholders.studioAppId = "${testApp}"
    buildConfigField "String", "STUDIO_UNIT", '"${testUnit}"'
  }
  release {
    manifestPlaceholders.studioAppId = "${prodApp}"
    buildConfigField "String", "STUDIO_UNIT", '"${prodUnit}"'
  }
 }
}
dependencies {
 implementation 'com.google.android.gms:play-services-ads:25.6.0'
 implementation 'com.google.android.ump:user-messaging-platform:4.0.0'
}
`)
edit(root+'AndroidManifest.xml',s=>s.replace('<manifest ','<manifest xmlns:tools="http://schemas.android.com/tools" ').replace('<application', '<uses-permission android:name="com.google.android.gms.permission.AD_ID" tools:node="remove"/><application').replace('<activity','<meta-data android:name="com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT" android:value="true"/><activity'))
