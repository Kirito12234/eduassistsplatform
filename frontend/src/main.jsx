import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AppProvider } from './context/AppContext.jsx'
import { WorkspaceProvider } from './context/WorkspaceContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WorkspaceProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </WorkspaceProvider>
  </StrictMode>,
)
