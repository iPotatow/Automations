import {createRoot} from 'react-dom/client'
import './app/globals.css'
import './app/catalog.css'
import Catalog from './components/catalog'
createRoot(document.getElementById('root')!).render(<Catalog/>)
