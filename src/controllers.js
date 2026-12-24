import {call,a,p} from './services.js'
import {randomUUID} from 'node:crypto'

export async function execute(body){
  const correlationId=randomUUID()
  const {dataId,features,details}=await call(a+'/samples',{...body,details:true})
  const source=details.mode==='kunna-mock'?'kunna-mock':'orchestrator'
  const meta={dataId,featureCount:7,source,correlationId,inputMode:details.mode}
  const {predictionId,prediction,timestamp,simulated}=await call(p+'/predictions',{features,meta})
  const result={dataId,predictionId,prediction,timestamp}
  if(simulated) Object.assign(result,{simulated:true,source:'kunna-mock'})
  // La petición estándar {} mantiene la respuesta compacta del contrato.
  if(body.details===true) result.details={...details,features}
  return result
}
