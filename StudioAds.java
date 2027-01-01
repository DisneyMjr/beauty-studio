package br.com.ilustre.beautystudio;

import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.rewarded.*;
import com.google.android.ump.*;
import android.app.Activity;
import android.os.Handler;
import android.os.Looper;

@CapacitorPlugin(name="StudioAds")
public class StudioAds extends Plugin {
 private PluginCall pending;
 private boolean earned;
 private final Handler handler=new Handler(Looper.getMainLooper());
 private static final String UNIT=BuildConfig.STUDIO_UNIT;
 @PluginMethod public void mode(PluginCall call){
  JSObject result=new JSObject();result.put("demo",BuildConfig.DEBUG);call.resolve(result);
 }
 private final Runnable timeout=()->finish(false);
 private void finish(boolean ok){
  handler.removeCallbacks(timeout);
  if(pending==null)return;
  JSObject out=new JSObject();out.put("earned",ok);
  pending.resolve(out);pending=null;
 }
 @PluginMethod public void privacy(PluginCall call){
  Activity a=getActivity();
  a.runOnUiThread(()->{
   ConsentInformation info=UserMessagingPlatform.getConsentInformation(a);
   if(info.getPrivacyOptionsRequirementStatus()==ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED)
    UserMessagingPlatform.showPrivacyOptionsForm(a,error->call.resolve());
   else call.reject("Sem opções disponíveis");
  });
 }
 @PluginMethod public void show(PluginCall call){
  Activity a=getActivity();
  a.runOnUiThread(()->{
   if(pending!=null){call.reject("Em andamento");return;}
   pending=call;earned=false;
   handler.postDelayed(timeout,25000);
   MobileAds.setRequestConfiguration(MobileAds.getRequestConfiguration().toBuilder()
    .setAgeRestrictedTreatment(AgeRestrictedTreatment.CHILD)
    .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build());
   ConsentInformation info=UserMessagingPlatform.getConsentInformation(a);
   ConsentRequestParameters params=new ConsentRequestParameters.Builder().setTagForUnderAgeOfConsent(true).build();
   info.requestConsentInfoUpdate(a,params,()->{
    if(call!=pending)return;
    UserMessagingPlatform.loadAndShowConsentFormIfRequired(a,error->{
     if(call!=pending)return;
     if(error!=null||!info.canRequestAds()){finish(false);return;}
     new Thread(()->MobileAds.initialize(a.getApplicationContext(),status->handler.post(()->loadBonus(a,call)))).start();
    });
   },error->{if(call==pending)finish(false);});
  });
 }
 private void loadBonus(Activity a,PluginCall call){
  if(call!=pending)return;
  RewardedAd.load(a,UNIT,new AdRequest.Builder().build(),new RewardedAdLoadCallback(){
   @Override public void onAdFailedToLoad(LoadAdError error){if(call==pending)finish(false);}
   @Override public void onAdLoaded(RewardedAd ad){
    if(call!=pending)return;
    if(a.isFinishing()||a.isDestroyed()||!a.hasWindowFocus()){finish(false);return;}
    handler.removeCallbacks(timeout);
    ad.setFullScreenContentCallback(new FullScreenContentCallback(){
     @Override public void onAdDismissedFullScreenContent(){if(call==pending)finish(earned);}
     @Override public void onAdFailedToShowFullScreenContent(AdError error){if(call==pending)finish(false);}
    });
    ad.show(a,reward->{if(call==pending&&reward.getAmount()>0)earned=true;});
   }
  });
 }
 @Override protected void handleOnDestroy(){finish(false);}
}