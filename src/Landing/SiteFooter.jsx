import { Container } from './components'
import { Link } from 'react-router-dom'

export default function SiteFooter({ copy }) { return <footer><Container className="footer-inner"><Link className="wordmark" to="/">SAATHI <span>AI</span></Link><div className="footer-links"><Link to="/privacy">{copy.privacy}</Link><a href="mailto:hello@saathi.example">{copy.help}</a><a href="/#accessibility">{copy.access}</a></div><p>{copy.status}</p></Container></footer> }
