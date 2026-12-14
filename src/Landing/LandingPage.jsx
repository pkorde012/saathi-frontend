import { useEffect, useState } from 'react'
import { content } from './content'
import SiteHeader from './SiteHeader'
import Hero from './Hero'
import { Faq, HowItWorks, Limits, MessageCheck, Partners, Privacy, Tasks } from './Sections'
import SiteFooter from './SiteFooter'

const savedLanguage = () => localStorage.getItem('saathi-language') || 'en'

export default function LandingPage() {
  const [language, setLanguage] = useState(savedLanguage)
  const page = content[language]
  useEffect(() => { document.documentElement.lang = language; localStorage.setItem('saathi-language', language) }, [language])
  return <><a className="skip-link" href="#main">Skip to content</a><SiteHeader language={language} copy={page.nav} onLanguage={setLanguage} /><main id="main"><Hero copy={page.hero} /><Tasks copy={page.tasks} /><MessageCheck copy={page.message} /><HowItWorks copy={page.steps} /><Limits copy={page.limits} /><Privacy copy={page.privacy} /><Faq copy={page.faq} /><Partners copy={page.partners} /></main><SiteFooter copy={page.footer} /></>
}
