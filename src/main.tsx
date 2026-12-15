import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './Enhancements.css'
import App from './App.tsx'
import EnhancementLayer from './EnhancementLayer.tsx'

function Root() {
  return (
    <>
      <App />
      <EnhancementLayer />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
