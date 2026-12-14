import { languages } from './content'
import { Container } from './components'
import { Link } from 'react-router-dom'

export default function SiteHeader({ language, copy, onLanguage }) {
  return <header className="site-header"><Container className="header-inner">
    <Link className="wordmark" to="/" aria-label="SAATHI AI home">SAATHI <span>AI</span></Link>
    <nav aria-label="Main navigation" className="nav-links"><a href="/#how">{copy.how}</a><a href="/#information">{copy.privacy}</a><a href="/#partners">{copy.partners}</a></nav>
    <div className="language-switcher" aria-label="Choose language">{languages.map((item) => <button type="button" onClick={() => onLanguage(item.code)} className={language === item.code ? 'active' : ''} lang={item.code} aria-pressed={language === item.code} key={item.code}>{item.label}</button>)}</div>
  </Container></header>
}
