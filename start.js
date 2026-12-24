import {spawn} from 'node:child_process'
const children=['../acquisition-service','../prediction-service','.'].map(cwd=>spawn(process.execPath,['src/index.js'],{cwd,stdio:'inherit'}))
function stop(){for(const proc of children)proc.kill()}
process.on('SIGTERM',stop)
process.on('SIGINT',stop)
for(const proc of children)proc.on('exit',code=>{if(code)process.exitCode=code;stop()})
