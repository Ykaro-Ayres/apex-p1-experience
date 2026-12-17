import { createRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/nav.css'
import './styles/film.css'
import './styles/editorial.css'
import App from './App'

history.scrollRestoration = 'manual'
createRoot(document.getElementById('root')!).render(<App />)
