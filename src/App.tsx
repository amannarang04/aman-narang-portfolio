import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, Code2, Command, Copy, Mail, Moon, MoveUpRight, Sun, X } from 'lucide-react'
import './App.css'

const Scene = lazy(() => import('./Scene'))

type Project = { name: string; description: string; language: string; html_url: string; stargazers_count: number; updated_at: string }
type Theme = 'light' | 'dark'

const GITHUB = 'https://github.com/amannarang04'
const LINKEDIN = 'https://www.linkedin.com/in/aman-narang-8aa904341'
const EMAIL = '0402narang@gmail.com'
const featured = [
  { repo: 'fieldsync', title: 'FieldSync', category: 'Civic tech', description: 'Offline-first field survey collection with versioned forms and idempotent sync.', accent: 'field', icon: '↗', tags: ['TypeScript', 'Offline-first', 'Sync'] },
  { repo: 'rlhf_pipeline', title: 'RLHF Pipeline', category: 'Machine learning', description: 'A hands-on pipeline exploring supervised fine-tuning with LoRA and 4-bit quantization.', accent: 'model', icon: '◉', tags: ['Python', 'LoRA', 'LLMs'] },
  { repo: 'campus-pulse', title: 'Campus Pulse', category: 'Community', description: 'A campus hub for discovering and managing student events and clubs.', accent: 'campus', icon: '✳', tags: ['TypeScript', 'Community', 'Product'] },
  { repo: 'Automated-AI-Transaction-categorsation', title: 'FinSense AI', category: 'Applied AI', description: 'AI-assisted transaction categorization using SBERT embeddings and zero-shot learning.', accent: 'finance', icon: '◎', tags: ['Python', 'SBERT', 'Finance'] },
]

function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('aman-theme') as Theme) || 'dark')
  const [repos, setRepos] = useState<Record<string, Project>>({})
  const [repoCount, setRepoCount] = useState<number | null>(null)
  const [apiState, setApiState] = useState<'loading' | 'live' | 'offline'>('loading')
  const [filter, setFilter] = useState('All')
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandIndex, setCommandIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState(false)
  const [time, setTime] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const commandInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('aman-theme', theme)
  }, [theme])
  useEffect(() => {
    const tick = () => setTime(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()))
    tick(); const timer = window.setInterval(tick, 30_000)
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.clearInterval(timer); window.removeEventListener('scroll', onScroll) }
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    fetch('https://api.github.com/users/amannarang04/repos?sort=updated&per_page=100', { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then(response => { if (!response.ok) throw new Error('GitHub API unavailable'); return response.json() })
      .then((data: Project[]) => {
        setRepoCount(data.length)
        setRepos(Object.fromEntries(data.map(repo => [repo.name.toLowerCase(), repo])))
        setApiState('live')
      }).catch(error => { if (error.name !== 'AbortError') setApiState('offline') })
    return () => controller.abort()
  }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setCommandOpen(value => !value) }
      if (event.key === 'Escape') setCommandOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => { if (commandOpen) window.setTimeout(() => commandInput.current?.focus(), 30) }, [commandOpen])

  const categories = ['All', 'AI / ML', 'Full-stack', 'Experiments']
  const projectTypes: Record<string, string> = { fieldsync: 'Full-stack', rlhf_pipeline: 'AI / ML', 'campus-pulse': 'Full-stack', 'automated-ai-transaction-categorsation': 'AI / ML' }
  const visibleProjects = useMemo(() => featured.filter(project => filter === 'All' || projectTypes[project.repo.toLowerCase()] === filter), [filter])
  const commands = [
    { label: 'Jump to selected work', hint: 'Section', action: () => document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Jump to about', hint: 'Section', action: () => document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Open GitHub profile', hint: 'External', action: () => window.open(GITHUB, '_blank', 'noopener,noreferrer') },
    { label: 'Say hello by email', hint: 'Contact', action: () => { window.location.href = `mailto:${EMAIL}` } },
    { label: 'Switch color theme', hint: 'Appearance', action: () => setTheme(current => current === 'dark' ? 'light' : 'dark') },
  ].filter(item => item.label.toLowerCase().includes(query.toLowerCase()))

  const copyEmail = async () => {
    await navigator.clipboard.writeText(EMAIL).catch(() => undefined)
    setCopied(true); window.setTimeout(() => setCopied(false), 1800)
  }
  const reveal = (event: React.MouseEvent<HTMLElement>) => {
    const target = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - target.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - target.top}px`)
  }

  return <div className="site-shell">
    <a className="skip-link" href="#main">Skip to content</a>
    <header className={`topbar ${scrolled ? 'topbar-scrolled' : ''}`}>
      <div className="nav-wrap">
        <a className="wordmark" href="#top" aria-label="Aman Narang home"><span className="mark">A<span>.</span></span><span className="wordmark-name">AMAN NARANG<small>INDEPENDENT BUILDER</small></span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="#work">Work</a><a href="#about">About</a><a href="#stack">Stack</a><a href="#contact">Contact</a></nav>
        <div className="nav-actions"><button className="icon-btn theme-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button><button className="command-trigger" onClick={() => setCommandOpen(true)} aria-label="Open quick navigation"><Command size={14} /><span>Quick nav</span><kbd>⌘ K</kbd></button><a className="availability" href="#contact"><span className="status-dot" />Open to ideas</a></div>
      </div>
    </header>

    <main id="main">
      <section className="hero section-frame" id="top">
        <div className="hero-gridline" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" />AI / ML <span className="eyebrow-dot">✳</span> FULL-STACK <span className="eyebrow-dot">✳</span> PRODUCT</div>
          <h1>Making<br /><span className="headline-italic">ideas</span> <span className="headline-outline">useful.</span></h1>
          <p className="hero-description">I’m Aman — an AI/ML developer and full-stack builder who likes turning curious ideas into practical software and thoughtful products.</p>
          <div className="hero-actions"><a className="button button-primary" href="#work">Explore selected work <ArrowDown size={15} /></a><a className="text-action" href={LINKEDIN} target="_blank" rel="noreferrer">A little more about me <ArrowUpRight size={15} /></a></div>
          <div className="hero-meta"><span>LOCAL TIME <span className="meta-pipe">/</span> IST {time || '—:—'}</span><span className="hero-index">PORTFOLIO&nbsp; 2026</span></div>
        </div>
        <div className="hero-art"><div className="canvas-wrap"><Suspense fallback={<div className="scene-fallback" aria-hidden="true" />}><Scene /></Suspense></div><div className="orbit-label orbit-label-top">CURIOSITY<br /><span>IN ORBIT</span></div><div className="orbit-label orbit-label-bottom"><span className="status-dot" /> SYSTEMS ONLINE <span className="orbit-time">{time || '—:—'} IST</span></div><span className="hero-cross cross-one">+</span><span className="hero-cross cross-two">+</span><div className="vertical-note">01—25 &nbsp; / &nbsp; KEEP MOVING</div></div>
        <a href="#work" className="scroll-cue" aria-label="Scroll to work"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
      </section>

      <div className="marquee" aria-label="Build useful things. Stay curious. Ship with intent."><div className="marquee-track">{Array.from({ length: 2 }).map((_, i) => <span className="marquee-sequence" key={i}>BUILD USEFUL THINGS <b>✳</b> STAY CURIOUS <b>✳</b> SHIP WITH INTENT <b>✳</b> MAKE IT MATTER <b>✳</b></span>)}</div></div>

      <section className="work-section section-pad section-frame" id="work">
        <div className="section-heading"><div><div className="section-kicker">01 <span>/</span> SELECTED WORK</div><h2>Some things<br />I’ve <em>made.</em></h2></div><div className="heading-aside"><p>Small experiments, practical tools, and ambitious ideas—built to learn by doing.</p><div className="live-repo"><span className={`live-dot ${apiState}`} />{apiState === 'loading' ? 'Connecting to GitHub…' : apiState === 'live' ? `${repoCount ?? 0} public repositories · live from GitHub` : 'Showing selected repositories'}</div></div></div>
        <div className="filter-row"><span className="filter-label">FILTER /</span>{categories.map(category => <button key={category} className={`filter-chip ${filter === category ? 'active' : ''}`} onClick={() => setFilter(category)}>{category}</button>)}<a className="all-projects-link" href={GITHUB} target="_blank" rel="noreferrer">ALL REPOSITORIES <MoveUpRight size={13} /></a></div>
        <div className="projects-grid">{visibleProjects.map((project, index) => {
          const live = repos[project.repo.toLowerCase()]
          return <a key={project.repo} href={live?.html_url ?? `${GITHUB}/${project.repo}`} target="_blank" rel="noreferrer" className={`project-card project-${project.accent}`} onMouseMove={reveal}>
            <div className="project-visual"><div className="project-visual-noise" /><div className={`project-art project-art-${project.accent}`} aria-hidden="true">
              {project.accent === 'field' && <><div className="field-sheet"><span>FIELD NOTE&nbsp;&nbsp; 009</span><i /><i /><i className="short" /><b>✓</b></div><div className="field-pin">↗</div></>}
              {project.accent === 'model' && <><div className="model-core">RL</div><div className="model-ring ring-a" /><div className="model-ring ring-b" /><div className="model-node node-a" /><div className="model-node node-b" /><div className="model-node node-c" /></>}
              {project.accent === 'campus' && <><div className="campus-ticket"><span>THU / 18:30</span><strong>MAKE<br />SOMETHING<br /><i>TOGETHER.</i></strong><b>STUDENT CLUBS · OPEN CALL</b></div><div className="campus-spark">✳</div></>}
              {project.accent === 'finance' && <><div className="fin-window"><div className="fin-window-top"><i /><i /><i /><span>FIN / INSIGHT</span></div><div className="fin-bars">{[32, 52, 43, 78, 59, 90, 64, 83, 45, 70, 100, 61].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div><div className="fin-label">SPENDING PATTERN <b>+12.8%</b></div></div><div className="fin-orbit" /></>}
            </div></div><div className="project-body"><div className="project-topline"><span>{project.category}</span><span className="project-number">0{index + 1} / 04</span></div><h3>{project.title}<ArrowUpRight size={18} /></h3><p>{project.description}</p><div className="project-foot"><div className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div><span className="project-live-meta">{live?.language ?? project.tags[0]}{live ? ` · ★ ${live.stargazers_count}` : ''}</span></div></div>
          </a>
        })}</div>
        <div className="work-bottom"><span>BUILT WITH A MIX OF INTENT, ITERATION & TOO MUCH COFFEE.</span><a href={GITHUB} target="_blank" rel="noreferrer">VIEW THE GITHUB <ArrowUpRight size={14} /></a></div>
      </section>

      <section className="about-section section-pad" id="about"><div className="section-frame about-layout"><div className="about-side-label"><span>02 / THE SHORT VERSION</span><div className="about-stamp">A<br /><i>N</i></div></div><div className="about-main"><h2>Curiosity is the<br /><em>starting point.</em></h2><div className="about-columns"><p className="about-lead">I enjoy taking a problem from “what if?” to something a person can actually use.</p><div className="about-copy"><p>My work moves between machine learning, web development, and product thinking. I learn by building: test an idea, get it in front of people, notice what’s missing, and make the next version better.</p><p>From offline-first field tools to language model training experiments, I’m interested in technology that solves real problems and gives people a reason to care.</p><a className="inline-link" href={LINKEDIN} target="_blank" rel="noreferrer">CONNECT ON LINKEDIN <ArrowUpRight size={14} /></a></div></div></div></div></section>

      <section className="stack-section section-pad section-frame" id="stack"><div className="section-heading"><div><div className="section-kicker">03 <span>/</span> CURRENT TOOLKIT</div><h2>Tools are tools.<br /><em>Ideas are the point.</em></h2></div><div className="heading-aside"><p>A growing toolkit for exploring problems from model to interface to shipped product.</p></div></div>
        <div className="stack-grid"><div className="stack-card stack-feature"><div className="stack-card-head"><span>01 / AI & MACHINE LEARNING</span><span className="stack-glyph">◉</span></div><h3>Teach software<br />to <em>think.</em></h3><div className="stack-tags"><span>Python</span><span>GenAI</span><span>RAG</span><span>NLP</span><span>Embeddings</span><span>XGBoost</span><span>TensorFlow</span><span>LoRA</span></div><div className="stack-orbit-art"><span /><span /><span /></div></div><div className="stack-card"><div className="stack-card-head"><span>02 / PRODUCT ENGINEERING</span><span className="stack-glyph">⌘</span></div><h3>Make it<br /><em>work beautifully.</em></h3><div className="stack-tags"><span>React</span><span>Next.js</span><span>FastAPI</span><span>Node.js</span><span>TypeScript</span><span>MySQL</span><span>SQLite</span></div><div className="stack-code">{`const idea = {\n  curiosity: true,\n  shipped: true,\n}`}<span>▍</span></div></div><div className="stack-card stack-wide"><div className="stack-card-head"><span>03 / BUILD & SHIP</span><span className="stack-glyph">↗</span></div><h3>From first commit<br />to <em>what’s next.</em></h3><div className="stack-tags"><span>Git</span><span>GitHub</span><span>Linux</span><span>Docker</span><span>GitHub Actions</span><span>Open source</span></div><div className="ship-path"><span>IDEA</span><i /><span>BUILD</span><i /><span>SHIP</span><i /><span>LEARN</span></div></div></div>
      </section>

      <section className="now-section section-pad"><div className="section-frame now-layout"><div><div className="section-kicker">04 <span>/</span> RIGHT NOW</div><h2>Always<br /><em>in progress.</em></h2><p className="now-intro">Currently exploring the seams between helpful AI, useful tools, and products with a little personality.</p></div><div className="now-panel"><div className="now-panel-head"><span><i className="status-dot" /> BUILD LOG</span><span>LIVE / 001</span></div><div className="now-entry"><span className="now-entry-index">01</span><div><strong>Trying ideas in AI</strong><p>From retrieval systems to fine-tuning, learning how to build AI that does something useful.</p></div><span className="now-entry-state">EXPLORING</span></div><div className="now-entry"><span className="now-entry-index">02</span><div><strong>Making things for the web</strong><p>Shipping full-stack projects, trying new tools, and getting better at product details.</p></div><span className="now-entry-state">BUILDING</span></div><div className="now-entry"><span className="now-entry-index">03</span><div><strong>Meeting good collaborators</strong><p>Open to interesting people, ambitious side projects, and the occasional hackathon.</p></div><span className="now-entry-state">OPEN</span></div><div className="now-panel-foot">LAST UPDATED / RIGHT NOW, PROBABLY</div></div></div></section>

      <section className="contact-section" id="contact"><div className="section-frame contact-inner"><div className="contact-top"><span>05 / START SOMETHING</span><span className="contact-spark">✳</span></div><h2>Good ideas<br />start with <em>hello.</em></h2><div className="contact-bottom"><p>Have a project, a problem worth solving, or just want to compare notes on building things? My inbox is open.</p><div className="contact-actions"><a className="button button-dark" href={`mailto:${EMAIL}`}><Mail size={16} /> LET’S TALK <ArrowUpRight size={14} /></a><button className="copy-email" onClick={copyEmail}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'COPIED' : EMAIL}</button></div></div></div></section>
    </main>

    <footer className="footer section-frame"><a className="wordmark" href="#top"><span className="mark">A<span>.</span></span><span className="wordmark-name">AMAN NARANG<small>MADE WITH INTENT, IN INDIA.</small></span></a><span className="footer-mid">© {new Date().getFullYear()} AMAN NARANG · ALWAYS A WORK IN PROGRESS.</span><div className="footer-links"><a href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={17} /></a><a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn"><BriefcaseBusiness size={17} /></a><a href={`mailto:${EMAIL}`} aria-label="Email"><Mail size={17} /></a><a href="#top" aria-label="Back to top"><ArrowUpRight size={17} /></a></div></footer>

    {commandOpen && <div className="command-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setCommandOpen(false) }}><div className="command-modal" role="dialog" aria-modal="true" aria-label="Quick navigation"><div className="command-search"><Command size={17} /><input ref={commandInput} value={query} onChange={event => { setQuery(event.target.value); setCommandIndex(0) }} onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); setCommandIndex(index => Math.min(index + 1, commands.length - 1)) } else if (event.key === 'ArrowUp') { event.preventDefault(); setCommandIndex(index => Math.max(index - 1, 0)) } else if (event.key === 'Enter' && commands[commandIndex]) { commands[commandIndex].action(); setCommandOpen(false); setQuery('') } }} placeholder="Where do you want to go?"/><kbd>ESC</kbd><button className="icon-btn" aria-label="Close quick navigation" onClick={() => setCommandOpen(false)}><X size={16}/></button></div><div className="command-results">{commands.map((item, index) => <button key={item.label} className={index === commandIndex ? 'selected' : ''} onMouseEnter={() => setCommandIndex(index)} onClick={() => { item.action(); setCommandOpen(false); setQuery('') }}><span className="command-result-icon">{index === 0 ? <ArrowDown size={15}/> : index === 2 ? <Code2 size={15}/> : <ArrowRight size={15}/>}</span><span>{item.label}</span><small>{item.hint}</small></button>)}{commands.length === 0 && <p className="command-empty">No matches. Try “work”, “about”, or “email”.</p>}</div><div className="command-footer"><span>↑ ↓ TO NAVIGATE</span><span>↵ TO SELECT</span><span>ESC TO CLOSE</span></div></div></div>}
    <div className="backdrop-grain" aria-hidden="true" />
  </div>
}

export default App
