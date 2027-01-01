import {Capacitor,registerPlugin} from '@capacitor/core'
const plugin=registerPlugin<{mode():Promise<{demo:boolean}>,show():Promise<{earned:boolean}>,privacy():Promise<void>}>('StudioAds')
export const enabled=Capacitor.getPlatform()==='android'
export let demo=true
if(enabled)void plugin.mode().then(result=>{demo=result.demo}).catch(()=>{})
export async function reward(){
 return enabled&&navigator.onLine&&(await plugin.show()).earned===true
}
export function privacy(){return plugin.privacy()}
