import { Button, Container, Section } from './components'
import SampleBill from './SampleBill'

export default function Hero({ copy }) { return <Section className="hero"><Container className="hero-grid"><div className="hero-copy"><p className="eyebrow">{copy.eyebrow}</p><h1>{copy.title}</h1><p className="lede">{copy.description}</p><Button>{copy.action}</Button><p className="age-note">{copy.note}</p></div><SampleBill /></Container></Section> }
