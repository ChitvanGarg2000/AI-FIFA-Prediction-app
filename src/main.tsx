import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { PredictionsProvider } from './hooks/PredictionsProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <PredictionsProvider>
        <App />
      </PredictionsProvider>
    </BrowserRouter>
  </StrictMode>,
)
