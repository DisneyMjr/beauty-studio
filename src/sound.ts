let ctx:AudioContext|undefined
export function sound(i:number){
 if(!window.AudioContext)return
 const c=ctx??=new AudioContext()
 if(c.state==='suspended')void c.resume()
 const t=c.currentTime,d=[.23,.26,.12,.19,.3,.22,.13,.29,.13,.4][i]
 const env=c.createGain()
 env.gain.setValueAtTime(.0001,t)
 env.gain.exponentialRampToValueAtTime(i===2?.13:.066,t+.012)
 env.gain.exponentialRampToValueAtTime(.0001,t+d)
 env.connect(c.destination)
 if([2,8,9].includes(i)){
 const osc=c.createOscillator()
 osc.frequency.setValueAtTime(i===2?620:440,t)
 osc.frequency.exponentialRampToValueAtTime(i===2?95:i===9?1440:730,t+d*.65)
 osc.connect(env);osc.start();osc.stop(t+d)
 }else{
 const buf=c.createBuffer(1,Math.ceil(c.sampleRate*d),c.sampleRate)
 const data=buf.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*(i===7?Math.sin(j/70)**2:1)
 const noise=c.createBufferSource(),filter=c.createBiquadFilter()
 filter.type='bandpass';filter.Q.value=i===0?4:.8
 filter.frequency.setValueAtTime([1600,4300,0,600,950,5400,850,3000][i],t)
 filter.frequency.exponentialRampToValueAtTime(i===3?6800:420,t+d)
 noise.buffer=buf;noise.connect(filter);filter.connect(env);noise.start()
 }
}