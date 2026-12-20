import { createRoot } from 'react-dom/client'
import Hero from '../../../shared/hero-kit/Hero.jsx'
import '../../../shared/hero-kit/hero.css'
import './theme.css'
import config from './config.js'

createRoot(document.getElementById('root')).render(<Hero config={config} />)
