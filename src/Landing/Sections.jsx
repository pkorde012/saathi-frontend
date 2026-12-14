import { Button, CheckIcon, Container, Section } from './components'
import { Link } from 'react-router-dom'

export function Tasks({ copy }) { return <Section><Container><h2>{copy.title}</h2><div className="task-list">{copy.items.map(([title, description], index) => <article className="task" key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div></Container></Section> }

export function MessageCheck({ copy }) { return <Section tone="surface"><Container className="message-layout"><div><h2>{copy.title}</h2><p className="message-intro">{copy.label}</p><blockquote className="sms">Dear customer, your account will be blocked today. Call <mark>080-4199-8500 now</mark> to verify your details.</blockquote></div><aside className="caution-card"><p className="caution-title"><span>!</span>{copy.warning}</p><p>{copy.next}</p></aside></Container></Section> }

export function HowItWorks({ copy }) { return <Section id="how"><Container><h2>{copy.title}</h2><ol className="steps">{copy.items.map(([number, title, body]) => <li key={number}><span>{number}</span><h3>{title}</h3><p>{body}</p></li>)}</ol></Container></Section> }

export function Limits({ copy }) { return <Section tone="surface"><Container className="limits-layout"><div><h2>{copy.title}</h2><p>{copy.intro}</p></div><ul className="limit-list">{copy.items.map((item) => <li key={item}><CheckIcon />{item}</li>)}</ul></Container></Section> }

export function Privacy({ copy }) { return <Section id="information"><Container className="privacy-box"><div><h2>{copy.title}</h2><p>{copy.body}</p></div><Link to="/privacy">{copy.link} <span aria-hidden="true">→</span></Link></Container></Section> }

export function Faq({ copy }) { return <Section><Container className="faq"><h2>{copy.title}</h2>{copy.items.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</Container></Section> }

export function Partners({ copy }) { return <Section id="partners" className="partners"><Container><div><h2>{copy.title}</h2><p>{copy.body}</p></div><Button>{copy.action}</Button></Container></Section> }
