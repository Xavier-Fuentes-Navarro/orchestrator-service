import {serve} from '../common.js'
import routes from './routes.js'
export const orchestrator=serve(8080,routes)
