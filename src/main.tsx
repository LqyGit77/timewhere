import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Dev: seed demo data from console with: seedDemoData()
import { seedDemoData } from './utils/seed'
;(window as any).seedDemoData = seedDemoData
