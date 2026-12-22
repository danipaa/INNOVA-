import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter-tight/wght.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './index.css'

const isAdmin = location.pathname.replace(/\/+$/, '') === '/admin'
const App = lazy(() => import('./App.jsx'))
const Admin = lazy(() => import('./admin/Admin.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={null}>{isAdmin ? <Admin /> : <App />}</Suspense>
  </StrictMode>
)
