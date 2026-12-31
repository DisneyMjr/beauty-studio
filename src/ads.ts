import {Capacitor} from '@capacitor/core'
export const enabled=Capacitor.getPlatform()==='android'&&import.meta.env.VITE_TEST_ADS==='true'
export async function reward(){
 if(!enabled)return false
 const {AdMob}=await import('@capacitor-community/admob')
 await AdMob.initialize({initializeForTesting:true})
 const info=await AdMob.requestConsentInfo()
 if(info.isConsentFormAvailable&&info.status==='REQUIRED')await AdMob.showConsentForm()
 if(!(await AdMob.requestConsentInfo()).canRequestAds)return false
 await AdMob.prepareRewardVideoAd({adId:'ca-app-pub-3940256099942544/5224354917',isTesting:true})
 const result=await AdMob.showRewardVideoAd()
 return result.amount>0
}