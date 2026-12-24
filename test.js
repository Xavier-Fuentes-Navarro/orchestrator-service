import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {once} from 'node:events'
import {tmpdir} from 'node:os'
const temp=mkdtempSync(tmpdir()+'/sod-')
const child=spawn(process.execPath,['start.js'],{stdio:'inherit',env:{...process.env,SOD_TEST:'1',HOST:'127.0.0.1',ACQUIRE_URL:'',PREDICT_URL:'',DATA_DIR:temp,KUNNA_TOKEN:'',MONGO_URI:''}})
async function api(port,path,body,status=200){
 const r=await fetch('http://127.0.0.1:'+port+path,body?{method:'POST',body:JSON.stringify(body)}:{})
 const data=await r.json()
 assert.equal(r.status,status,JSON.stringify(data));return data
}
try{
 for(let i=0;i<100;i++){
   if(child.exitCode!==null) throw Error('Falló el arranque')
   try{if((await api(3002,'/ready')).ready){await api(3001,'/health');await api(8080,'/health');break}}catch{}
   await new Promise(r=>setTimeout(r,150))
 }
 for(const [port,name] of [[8080,'orchestrator'],[3001,'acquisition'],[3002,'prediction']]){
  assert.deepEqual(await api(port,'/health'),{status:'ok',service:name+'-service'})
 }
 const names=['consumo_t','consumo_t-1','consumo_t-2','hora','dia_semana','mes','dia_mes']
 assert.deepEqual(await api(3002,'/features'),{features:names})
 const m=await api(8080,'/model')
 const out=await api(3002,'/predictions',{features:m.sample},201)
 assert(Math.abs(out.prediction-m.expected)<0.0001*Math.max(1,m.expected))
 assert.deepEqual(Object.keys(out).sort(),['latencyMs','prediction','predictionId','timestamp'])
 const a=await api(3001,'/samples',{},201)
 assert.deepEqual(a.features,m.sample)
 assert.equal(a.featureCount,7);assert.equal(a.features.length,7)
 assert.deepEqual(Object.keys(a).sort(),['createdAt','dataId','featureCount','features'])
 const f=await api(8080,'/executions',{})
 assert(Math.abs(f.prediction-m.expected)<0.0001*Math.max(1,m.expected))
 assert.deepEqual(Object.keys(f).sort(),['dataId','prediction','predictionId','timestamp'])
 assert.equal((await api(8080,'/history'))[0].dataId,(await api(3001,'/measurements'))[0].id)
 await api(3002,'/predictions',{features:[1]},400)
 await api(8080,'/executions',{mode:'manual',values:[-1,2,3]},400)
 const results=[]
 for(const [example,item] of m.examples.entries()){
  const x=await api(8080,'/executions',{mode:'moodle',example,details:true})
  assert.equal(x.details.line,item.line)
  assert.deepEqual(x.details.features,item.sample)
  assert.equal(x.details.observed,item.observed)
  assert.equal(x.simulated,undefined)
  assert(Math.abs(x.prediction-item.expected)<0.0001*Math.max(1,item.expected))
  results.push(x.prediction)
 }
 assert(new Set(results).size>1)
 console.log('OK Moodle · resultados ONNX',results)
 await api(8080,'/executions',{mode:'moodle',example:-1},400)
 await api(8080,'/executions',{mode:'moodle',example:m.examples.length},400)
 await api(3002,'/predictions',{features:m.sample,meta:{source:'kunna-mock'}},400)
 const mock=await api(8080,'/executions',{mode:'kunna-mock'})
 assert.equal(mock.prediction,0)
 assert.equal(mock.simulated,true)
 assert((await api(8080,'/history')).some(x=>x.id===mock.predictionId&&x.simulated===true&&x.source==='kunna-mock'))
 assert((await api(3001,'/measurements')).some(x=>x.id===mock.dataId&&x.simulated===true))
 await api(8080,'/executions',{mode:'kunna'},502)
 process.env.SOD_TEST='1'
 process.env.KUNNA_TOKEN='mock'
 process.env.DEVICE_ID='dispositivo-prueba'
 const {getTimeRange,getValues,processMeasurements}=await import('../acquisition-service/src/kunna.service.js')
 const r=getTimeRange(new Date('2026-11-25T22:00:00Z'))
 assert.deepEqual(r.dates,['2026-11-25','2026-11-24','2026-11-23'])
 assert.equal(getTimeRange(new Date('2026-11-25T21:59:59Z')).dates[0],'2026-11-24')
 const records=r.dates.map((date,i)=>({timestamp:date+'T01:00:00Z',value:648-i,device_id:'dispositivo-prueba',metric:'kWh',magnitude:'electricityfacility'})).reverse()
 assert.deepEqual(await getValues(r,async(url,o)=>{
  assert.equal(JSON.parse(o.body).aggregation.interval_minutes,1440)
  return Response.json({data:{records}})
 }),[648,647,646])
 assert.throws(()=>processMeasurements({data:{records:records.slice(1)}},r))
 assert.throws(()=>processMeasurements({data:{records:[...records,records[0]]}},r))
 console.log('OK contratos HTTP, ONNX, persistencia, errores, 23:00 y Kunna simulada')
}finally{
 if(child.exitCode===null && child.signalCode===null){
   const closed=once(child,'close')
   child.kill()
   await closed
 }
 rmSync(temp,{recursive:true,force:true})
}
