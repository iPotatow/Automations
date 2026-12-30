import react from '@vitejs/plugin-react'
import {fileURLToPath} from 'node:url'
export default {base:'./',plugins:[react()],resolve:{alias:{'@':fileURLToPath(new URL('.',import.meta.url))}}}
