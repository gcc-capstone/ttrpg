import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { GlobalStoreProvider } from './session/GlobalStore.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GlobalStoreProvider>
      <App />
    </GlobalStoreProvider>
  </StrictMode>,
)
