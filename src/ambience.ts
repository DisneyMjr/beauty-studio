import {Capacitor, CapacitorHttp} from '@capacitor/core'

export type Weather = 'clear' | 'cloudy' | 'rain'
const forecastUrl = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-19.88&lon=-44.98'

export function clockLight(date: Date) {
 const hour = date.getHours() + date.getMinutes()/60
 if (hour >= 5.5 && hour < 7) return 4
 if (hour >= 7 && hour < 17.5) return 1
 if (hour >= 17.5 && hour < 19) return 0
 return 3
}

export function weatherFrom(data: unknown): Weather | undefined {
 const symbol = (data as {properties?:{timeseries?:{data?:{next_1_hours?:{summary?:{symbol_code?:unknown}}}}[]}})
  ?.properties?.timeseries?.[0]?.data?.next_1_hours?.summary?.symbol_code
 if (typeof symbol !== 'string') return
 if (/rain|sleet|thunder|snow/.test(symbol)) return 'rain'
 if (/cloud|fog/.test(symbol)) return 'cloudy'
 if (/clearsky|fair/.test(symbol)) return 'clear'
}

export async function fetchWeather() {
 if (Capacitor.isNativePlatform()) {
  const response = await CapacitorHttp.get({url:forecastUrl,headers:{'User-Agent':'BeautyStudio/1.0 https://github.com/DisneyMjr/beauty-studio'},connectTimeout:8000,readTimeout:8000})
  if (response.status === 200) return weatherFrom(response.data)
 } else {
  const response = await fetch(forecastUrl,{signal:AbortSignal.timeout(8000)})
  if (response.ok) return weatherFrom(await response.json())
 }
}
