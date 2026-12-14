import { Link } from 'react-router-dom'
import { Container, Section } from './components'

export default function PrivacyPage() {
  return <><header className="site-header"><Container className="header-inner"><Link className="wordmark" to="/">SAATHI <span>AI</span></Link><Link className="back-link" to="/">← Back to SAATHI AI</Link></Container></header><main id="main"><Section className="privacy-page"><Container><p className="eyebrow">Privacy summary</p><h1>Your information stays in your control.</h1><p className="lede">This preview page does not collect information. The pilot privacy notice will be published before people can use the service.</p><div className="privacy-detail"><h2>What we plan to do</h2><ul><li>Let you use essential tasks without an account.</li><li>Not sell your data.</li><li>Give you a clear action to clear your session.</li></ul></div><p className="legal-note">This is a plain-language summary, not the final legal privacy notice.</p></Container></Section></main></>
}
