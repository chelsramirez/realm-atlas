import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import RealmAtlas from './RealmAtlas.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RealmAtlas />
  </StrictMode>,
)
