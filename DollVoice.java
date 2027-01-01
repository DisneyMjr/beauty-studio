package br.com.ilustre.beautystudio;

import android.app.Activity;
import android.content.Intent;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.util.Locale;

@CapacitorPlugin(name="DollVoice")
public class DollVoice extends Plugin {
 private TextToSpeech engine;
 private volatile boolean ready;
 private PluginCall speaking;
 @Override public void load(){
  engine=new TextToSpeech(getContext(),status->{
   if(status!=TextToSpeech.SUCCESS||engine==null)return;
   ready=engine.setLanguage(Locale.forLanguageTag("pt-BR"))>=0;
   engine.setOnUtteranceProgressListener(new UtteranceProgressListener(){
    public void onStart(String id){}
    public void onDone(String id){finishVoice(id,true);}
    public void onError(String id){finishVoice(id,false);}
   });
  });
 }
 private synchronized void finishVoice(String id,boolean ok){
  if(speaking==null||!speaking.getCallbackId().equals(id))return;
  if(ok)speaking.resolve();else speaking.reject("Voz indisponível");
  speaking=null;
 }
 @PluginMethod public void listen(PluginCall call){
  Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
  intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
  intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"pt-BR");
  intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
  intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);
  intent.putExtra(RecognizerIntent.EXTRA_PROMPT,"Fale com a boneca");
  try{startActivityForResult(call,intent,"heard");}catch(Exception e){call.reject("Reconhecimento indisponível");}
 }
 @ActivityCallback private void heard(PluginCall call,ActivityResult result){
  if(call==null)return;
  Intent data=result.getData();
  if(result.getResultCode()!=Activity.RESULT_OK||data==null){call.reject("Cancelado");return;}
  java.util.ArrayList<String> list=data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
  if(list==null||list.isEmpty()){call.reject("Sem voz");return;}
  JSObject obj=new JSObject();obj.put("text",list.get(0));call.resolve(obj);
 }
 @PluginMethod public synchronized void speak(PluginCall call){
  if(!ready){call.reject("Instale a voz pt-BR");return;}
  halt();speaking=call;
  engine.setPitch(call.getDouble("pitch",1.0).floatValue());
  engine.setSpeechRate(call.getDouble("rate",.96).floatValue());
  if(engine.speak(call.getString("text",""),TextToSpeech.QUEUE_FLUSH,null,call.getCallbackId())==TextToSpeech.ERROR)finishVoice(call.getCallbackId(),false);
 }
 private synchronized void halt(){
  if(engine!=null)engine.stop();
  if(speaking!=null)speaking.resolve();
  speaking=null;
 }
 @PluginMethod public void stop(PluginCall call){halt();call.resolve();}
 @Override protected void handleOnPause(){halt();}
 @Override protected void handleOnDestroy(){halt();ready=false;if(engine!=null)engine.shutdown();}
}