import {execute} from './controllers.js'
import {call,p} from './services.js'
export default {'POST /executions':execute,'GET /history':()=>call(p+'/predictions'),'GET /model':()=>call(p+'/model')}
