import {env,check} from '../common.js'
export const a=env.ACQUIRE_URL||'http://127.0.0.1:3001',p=env.PREDICT_URL||'http://127.0.0.1:3002'
export async function call(url,body){
  let r
  try{r=await fetch(url,{signal:AbortSignal.timeout(22000),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})}
  catch(e){check(false,'Servicio no disponible. Comprueba los puertos 3001 y 3002',e.name==="TimeoutError"?504:502)}
  const data=await r.json()
  check(r.ok,data.error||"Fallo de servicio",r.status===504?504:r.status===400?400:502)
  return data
}
