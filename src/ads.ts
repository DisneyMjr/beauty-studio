import {Capacitor,registerPlugin} from '@capacitor/core'
const plugin=registerPlugin<{show():Promise<{earned:boolean}>,privacy():Promise<void>}>('StudioAds')
export const enabled=Capacitor.getPlatform()==='android'
export const demo=import.meta.env.VITE_AD_MODE!=='live'
export async function reward(){
 return enabled&&navigator.onLine&&(await plugin.show()).earned===true
}
export function privacy(){return plugin.privacy()}
