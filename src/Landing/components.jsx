/** @param {{ children: React.ReactNode, className?: string }} props */
export function Container({ children, className = '' }) { return <div className={`container ${className}`}>{children}</div> }

/** @param {{ children: React.ReactNode, id?: string, tone?: string, className?: string }} props */
export function Section({ children, id, tone = '', className = '' }) { return <section id={id} className={`section ${tone} ${className}`}>{children}</section> }

/** @param {{ children: React.ReactNode, href?: string, className?: string }} props */
export function Button({ children, href = '#partners', className = '' }) { return <a className={`button ${className}`} href={href}>{children}<span aria-hidden="true">→</span></a> }

export function CheckIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg> }
