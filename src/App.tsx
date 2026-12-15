import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, Check, ChevronRight, Clock3, Code2, Command, Cpu,
  ExternalLink, Folder, LayoutGrid, Mail, Maximize2, Minus,
  Monitor, MoreHorizontal, Search, Settings2, SlidersHorizontal, Sparkles,
  Square, Star, Terminal, UserRound, Wifi, X, Zap, type LucideIcon,
} from 'lucide-react'
import './App.css'

type AppId = 'welcome' | 'about' | 'projects' | 'skills' | 'terminal' | 'contact' | 'control' | 'clock'
type AppDefinition = { id: AppId; title: string; subtitle: string; icon: LucideIcon; color: string }
type DesktopWindow = { id: AppId; x: number; y: number; width: number; height: number; z: number; minimized: boolean; maximized: boolean }
type Repo = { id: number; name: string; description: string | null; language: string | null; html_url: string; homepage: string | null; stargazers_count: number; forks_count: number; updated_at: string; topics: string[] }
type TerminalRow = { prompt?: string; text: string; error?: boolean }

const apps: AppDefinition[] = [
  { id: 'welcome', title: 'Welcome', subtitle: 'The workspace', icon: Monitor, color: '#5de0ff' },
  { id: 'projects', title: 'Projects', subtitle: 'GitHub explorer', icon: Folder, color: '#f4c76d' },
  { id: 'about', title: 'About Aman', subtitle: 'Profile & notes', icon: UserRound, color: '#c49bff' },
  { id: 'skills', title: 'Skill map', subtitle: 'Tools & areas', icon: Cpu, color: '#65e1af' },
  { id: 'terminal', title: 'Terminal', subtitle: 'Command line', icon: Terminal, color: '#69ebc1' },
  { id: 'contact', title: 'Contact', subtitle: 'Start a conversation', icon: Mail, color: '#ff8aa3' },
  { id: 'control', title: 'Control room', subtitle: 'Display settings', icon: SlidersHorizontal, color: '#85a7ff' },
  { id: 'clock', title: 'World clock', subtitle: 'Local time & status', icon: Clock3, color: '#ffb47b' },
]
const skills: Record<string, string[]> = {
  'AI / ML': ['Python', 'GenAI', 'RAG', 'NLP', 'Embeddings', 'XGBoost', 'TensorFlow', 'LoRA'],
  Frontend: ['React', 'Next.js', 'JavaScript', 'TypeScript', 'HTML', 'CSS'],
  Backend: ['FastAPI', 'Node.js', 'MySQL', 'SQLite', 'REST APIs', 'Java'],
  'Build & ship': ['Git', 'GitHub', 'Linux', 'Docker', 'GitHub Actions'],
}
const categories = ['All', 'AI / ML', 'Web', 'Other']
const emailAddress = '0402narang@gmail.com'
const githubProfile = 'https://github.com/amannarang04'
const linkedIn = 'https://www.linkedin.com/in/aman-narang-8aa904341'

function iconFor(id: AppId, size = 18) {
  const Icon = apps.find(app => app.id === id)?.icon ?? Monitor
  return <Icon size={size} strokeWidth={1.7} />
}

function makeWindow(id: AppId, z: number): DesktopWindow {
  const sizes: Record<AppId, [number, number]> = {
    welcome: [690, 465], projects: [950, 610], about: [700, 510], skills: [770, 560],
    terminal: [760, 500], contact: [570, 430], control: [620, 510], clock: [570, 440],
  }
  const [width, height] = sizes[id]
  const safeWidth = Math.min(width, window.innerWidth - 28)
  const safeHeight = Math.min(height, window.innerHeight - 112)
  return { id, x: Math.max(14, (window.innerWidth - safeWidth) / 2 + (z % 4) * 19), y: Math.max(44, (window.innerHeight - safeHeight - 58) / 2 + (z % 4) * 17), width: safeWidth, height: safeHeight, z, minimized: false, maximized: false }
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('aman-desktop-theme') || 'aurora')
  const [wallpaper, setWallpaper] = useState(() => localStorage.getItem('aman-desktop-wallpaper') || 'orbit')
  const [windows, setWindows] = useState<DesktopWindow[]>(() => [makeWindow('welcome', 10)])
  const [activeId, setActiveId] = useState<AppId>('welcome')
  const [topZ, setTopZ] = useState(11)
  const [launcherOpen, setLauncherOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [quickQuery, setQuickQuery] = useState('')
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const [clock, setClock] = useState(() => new Date())
  const [repos, setRepos] = useState<Repo[]>([])
  const [repoState, setRepoState] = useState<'loading' | 'online' | 'offline'>('loading')
  const [repoQuery, setRepoQuery] = useState('')
  const [repoCategory, setRepoCategory] = useState('All')
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null)
  const [aboutTab, setAboutTab] = useState('Profile')
  const [skillCategory, setSkillCategory] = useState('AI / ML')
  const [selectedSkill, setSelectedSkill] = useState('Python')
  const [terminalInput, setTerminalInput] = useState('')
  const [terminalRows, setTerminalRows] = useState<TerminalRow[]>([
    { text: 'AMAN_OS SHELL · BROWSER SANDBOX' },
    { text: 'No real shell commands run here. Type help to explore.' },
  ])
  const [copied, setCopied] = useState(false)
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null)
  const [sessionStart] = useState(() => Date.now())
  const terminalOutput = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: AppId; x: number; y: number; startX: number; startY: number } | null>(null)
  const resize = useRef<{ id: AppId; width: number; height: number; startX: number; startY: number } | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.wallpaper = wallpaper
    localStorage.setItem('aman-desktop-theme', theme)
    localStorage.setItem('aman-desktop-wallpaper', wallpaper)
  }, [theme, wallpaper])
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    fetch('https://api.github.com/users/amannarang04/repos?sort=updated&per_page=100', { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then(response => { if (!response.ok) throw new Error('GitHub is unreachable'); return response.json() })
      .then((data: Repo[]) => { setRepos(data); setSelectedRepo(data[0] ?? null); setRepoState('online') })
      .catch(error => { if (error.name !== 'AbortError') setRepoState('offline') })
    return () => controller.abort()
  }, [])
  useEffect(() => { terminalOutput.current?.scrollTo({ top: terminalOutput.current.scrollHeight, behavior: 'smooth' }) }, [terminalRows])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setQuickOpen(value => !value); setLauncherOpen(false) }
      if (event.key === 'Escape') { setQuickOpen(false); setLauncherOpen(false); setContextMenu(null) }
      if (event.key === 'F1') { event.preventDefault(); openApp('welcome') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const timeString = useMemo(() => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(clock), [clock])
  const dateString = useMemo(() => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(clock), [clock])
  const filteredRepos = useMemo(() => repos.filter(repo => {
    const text = `${repo.name} ${repo.description ?? ''} ${repo.language ?? ''}`.toLowerCase()
    const isWeb = ['JavaScript', 'TypeScript', 'HTML', 'CSS'].includes(repo.language ?? '')
    const isAi = repo.language === 'Python' || /ai|ml|rag|llm|model|neural/i.test(`${repo.name} ${repo.description ?? ''}`)
    const matchesCategory = repoCategory === 'All' || (repoCategory === 'AI / ML' && isAi) || (repoCategory === 'Web' && isWeb) || (repoCategory === 'Other' && !isAi && !isWeb)
    return matchesCategory && text.includes(repoQuery.toLowerCase())
  }), [repos, repoCategory, repoQuery])
  const quickApps = apps.filter(app => `${app.title} ${app.subtitle}`.toLowerCase().includes(quickQuery.toLowerCase()))
  const quickRepos = quickQuery.trim() ? repos.filter(repo => `${repo.name} ${repo.description ?? ''}`.toLowerCase().includes(quickQuery.toLowerCase())).slice(0, 5) : []

  function openApp(id: AppId) {
    setTopZ(value => value + 1)
    setWindows(current => {
      const existing = current.find(item => item.id === id)
      if (existing) return current.map(item => item.id === id ? { ...item, minimized: false, z: topZ + 1 } : item)
      return [...current, { ...makeWindow(id, topZ + 1), z: topZ + 1 }]
    })
    setActiveId(id); setLauncherOpen(false); setQuickOpen(false); setContextMenu(null)
  }
  function focusWindow(id: AppId) {
    setActiveId(id); setTopZ(value => value + 1)
    setWindows(current => current.map(item => item.id === id ? { ...item, minimized: false, z: topZ + 1 } : item))
  }
  function closeWindow(id: AppId) {
    setWindows(current => current.filter(item => item.id !== id))
    if (activeId === id) {
      const next = windows.filter(item => item.id !== id && !item.minimized).sort((a, b) => b.z - a.z)[0]
      if (next) setActiveId(next.id)
    }
  }
  function minimizeWindow(id: AppId) {
    setWindows(current => current.map(item => item.id === id ? { ...item, minimized: true } : item))
    const next = windows.filter(item => item.id !== id && !item.minimized).sort((a, b) => b.z - a.z)[0]
    if (next) setActiveId(next.id)
  }
  function maximizeWindow(id: AppId) {
    setWindows(current => current.map(item => item.id === id ? { ...item, maximized: !item.maximized, x: 12, y: 48, width: window.innerWidth - 24, height: window.innerHeight - 112 } : item))
    focusWindow(id)
  }
  function startDrag(event: PointerEvent<HTMLDivElement>, item: DesktopWindow) {
    if ((event.target as HTMLElement).closest('button') || item.maximized || window.innerWidth < 700) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: item.id, x: item.x, y: item.y, startX: event.clientX, startY: event.clientY }
    focusWindow(item.id)
  }
  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    const current = drag.current
    const x = Math.max(0, Math.min(window.innerWidth - 220, current.x + event.clientX - current.startX))
    const y = Math.max(42, Math.min(window.innerHeight - 150, current.y + event.clientY - current.startY))
    setWindows(items => items.map(item => item.id === current.id ? { ...item, x, y } : item))
  }
  function stopDrag() { drag.current = null }
  function startResize(event: PointerEvent<HTMLSpanElement>, item: DesktopWindow) {
    event.stopPropagation()
    if (item.maximized || window.innerWidth < 700) return
    event.currentTarget.setPointerCapture(event.pointerId)
    resize.current = { id: item.id, width: item.width, height: item.height, startX: event.clientX, startY: event.clientY }
  }
  function moveResize(event: PointerEvent<HTMLSpanElement>) {
    if (!resize.current) return
    const current = resize.current
    const item = windows.find(value => value.id === current.id)
    if (!item) return
    const width = Math.max(360, Math.min(window.innerWidth - 24 - item.x, current.width + event.clientX - current.startX))
    const height = Math.max(275, Math.min(window.innerHeight - 104 - item.y, current.height + event.clientY - current.startY))
    setWindows(items => items.map(value => value.id === current.id ? { ...value, width, height } : value))
  }
  function stopResize() { resize.current = null }
  function copyEmail() {
    void navigator.clipboard.writeText(emailAddress).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500) }).catch(() => setCopied(false))
  }
  function runCommand(raw: string) {
    const command = raw.trim()
    if (!command) return
    setTerminalInput('')
    if (command.toLowerCase() === 'clear') { setTerminalRows([]); return }
    setTerminalRows(rows => [...rows, { prompt: command, text: '' }])
    const reply = (text: string, error = false) => setTerminalRows(rows => [...rows, { text, error }])
    const key = command.toLowerCase()
    if (key === 'help') reply('help · whoami · ls · time · projects · skills · contact · theme · wallpaper · clear')
    else if (key === 'whoami') reply('Aman Narang — AI/ML developer, full-stack builder, product-focused engineer.')
    else if (key === 'ls') reply('about.app   projects.app   skills.app   contact.app   control.app')
    else if (key === 'time') reply(`${dateString} · ${timeString} IST`)
    else if (key === 'projects' || key === 'open projects') { reply('Opening Projects.app…'); openApp('projects') }
    else if (key === 'skills' || key === 'open skills') { reply('Opening Skill map…'); openApp('skills') }
    else if (key === 'about' || key === 'open about') { reply('Opening About Aman…'); openApp('about') }
    else if (key === 'contact' || key === 'open contact') { reply('Opening Contact…'); openApp('contact') }
    else if (key === 'theme') { setTheme(value => value === 'aurora' ? 'amber' : value === 'amber' ? 'mono' : 'aurora'); reply('Display theme cycled.') }
    else if (key === 'wallpaper') { setWallpaper(value => value === 'orbit' ? 'grid' : value === 'grid' ? 'waves' : 'orbit'); reply('Wallpaper changed.') }
    else if (key === 'github') { reply('Opening GitHub profile…'); window.open(githubProfile, '_blank', 'noopener,noreferrer') }
    else if (key === 'linkedin') { reply('Opening LinkedIn…'); window.open(linkedIn, '_blank', 'noopener,noreferrer') }
    else if (key === 'sudo hire aman') reply('Excellent idea. Open Contact.app and let’s talk.')
    else reply(`Unknown command: ${command}. Type help to see what this shell can do.`, true)
  }
  function submitTerminal(event: FormEvent<HTMLFormElement>) { event.preventDefault(); runCommand(terminalInput) }

  const renderApp = (id: AppId): ReactNode => {
    if (id === 'welcome') return <div className="welcome-app">
      <div className="welcome-main"><div className="avatar-orbit"><div className="avatar-core">AN<span>.</span></div><i className="satellite satellite-a"/><i className="satellite satellite-b"/></div><div className="welcome-copy"><div className="pane-eyebrow">PERSONAL WORKSPACE <span>·</span> 2026</div><h2>Hey, I’m <b>Aman.</b></h2><div className="welcome-role"><span className="online-pip"/> AI/ML developer <i>/</i> Full-stack builder</div><p>Welcome in. Click around, open a few apps, and see what I’ve been building lately.</p><div className="welcome-actions"><button className="system-button primary-system" onClick={() => openApp('projects')}><Folder size={15}/> Browse projects <ArrowRight size={14}/></button><button className="system-button" onClick={() => openApp('terminal')}><Terminal size={14}/> Open terminal <span className="kbd-hint">~</span></button></div></div></div>
      <div className="welcome-footer"><span><Activity size={13}/> PROFILE README SYNCED</span><span><span className={`api-pip ${repoState}`}/>{repoState === 'loading' ? 'CONNECTING TO GITHUB' : repoState === 'online' ? `${repos.length} PUBLIC REPOSITORIES LOADED` : 'OFFLINE MODE · PROJECTS STILL AVAILABLE'}</span><button onClick={() => openApp('control')}>PERSONALIZE <ChevronRight size={12}/></button></div>
    </div>
    if (id === 'about') return <div className="about-app">
      <div className="about-sidebar"><div className="profile-badge">AN</div><strong>Aman Narang</strong><small>Developer · builder</small>{['Profile', 'Focus', 'Principles'].map(tab => <button className={aboutTab === tab ? 'selected' : ''} key={tab} onClick={() => setAboutTab(tab)}>{tab === 'Profile' ? <UserRound size={14}/> : tab === 'Focus' ? <Cpu size={14}/> : <Sparkles size={14}/>} {tab}</button>)}</div>
      <div className="about-detail"><div className="pane-eyebrow">ABOUT.AMAN <span>/</span> {aboutTab.toUpperCase()}</div>{aboutTab === 'Profile' ? <><h2>Builder at heart.<br/><em>Curious by default.</em></h2><p>I’m Aman, an AI/ML developer and full-stack builder. I learn by turning ideas into working software, then improving the details that make a tool useful.</p><p>This workspace pulls together selected public projects, the tools I use, and the best ways to reach me.</p></> : aboutTab === 'Focus' ? <><h2>Where I spend<br/><em>my curiosity.</em></h2><div className="focus-list"><div><Cpu size={16}/><span><b>Applied AI</b><small>RAG, NLP, embeddings, fine-tuning</small></span></div><div><Code2 size={16}/><span><b>Full-stack products</b><small>From browser interfaces to APIs and data</small></span></div><div><Zap size={16}/><span><b>Useful experiments</b><small>Build small, learn quickly, iterate</small></span></div></div></> : <><h2>Good software<br/><em>helps someone.</em></h2><p>Stay curious. Make the idea real. Sweat the small interactions. Keep learning in public.</p><p>That’s the thread connecting my AI projects, web apps, and experiments.</p></>}<div className="about-links"><a href={githubProfile} target="_blank" rel="noreferrer"><Code2 size={14}/> GitHub <ExternalLink size={12}/></a><a href={linkedIn} target="_blank" rel="noreferrer"><ExternalLink size={14}/> LinkedIn <ExternalLink size={12}/></a></div></div>
    </div>
    if (id === 'projects') return <div className="projects-app">
      <aside className="project-sidebar"><div className="project-search"><Search size={14}/><input value={repoQuery} onChange={event => setRepoQuery(event.target.value)} placeholder="Search repositories" aria-label="Search repositories"/></div><div className="project-filters">{categories.map(category => <button key={category} className={repoCategory === category ? 'selected' : ''} onClick={() => setRepoCategory(category)}>{category}<span>{category === 'All' ? repos.length : category === 'AI / ML' ? repos.filter(repo => repo.language === 'Python').length : category === 'Web' ? repos.filter(repo => ['JavaScript','TypeScript','HTML','CSS'].includes(repo.language ?? '')).length : ''}</span></button>)}</div><div className="repo-list-head"><span>REPOSITORIES</span><span>{repoState === 'online' ? 'LIVE' : repoState === 'loading' ? 'SYNC…' : 'CACHED'}</span></div><div className="repo-list">{filteredRepos.map(repo => <button key={repo.id} className={`repo-row ${selectedRepo?.id === repo.id ? 'selected' : ''}`} onClick={() => setSelectedRepo(repo)}><span className="repo-file-icon"><Code2 size={14}/></span><span className="repo-row-copy"><b>{repo.name}</b><small>{repo.language ?? 'Project'} · ★ {repo.stargazers_count}</small></span><ChevronRight size={13}/></button>)}{filteredRepos.length === 0 && <div className="repo-empty">No repositories match that search.</div>}</div></aside>
      <div className="project-detail">{selectedRepo ? <><div className="detail-top"><span className="detail-icon"><Folder size={20}/></span><div><span className="pane-eyebrow">REPOSITORY / PUBLIC</span><h2>{selectedRepo.name}</h2></div><a className="external-button" href={selectedRepo.html_url} target="_blank" rel="noreferrer" aria-label="Open repository on GitHub"><ExternalLink size={15}/></a></div><p className="repo-description">{selectedRepo.description || 'A public project on Aman’s GitHub. Open the repository to explore its code and current details.'}</p><div className="repo-stats"><div><small>LANGUAGE</small><b><i className={`language-dot ${selectedRepo.language?.toLowerCase().replace(/[^a-z]/g,'') || 'other'}`}/>{selectedRepo.language ?? 'Not specified'}</b></div><div><small>STARS</small><b><Star size={13}/>{selectedRepo.stargazers_count}</b></div><div><small>FORKS</small><b><Code2 size={13}/>{selectedRepo.forks_count}</b></div><div><small>UPDATED</small><b><Clock3 size={13}/>{new Intl.DateTimeFormat('en',{month:'short',day:'numeric',year:'numeric'}).format(new Date(selectedRepo.updated_at))}</b></div></div>{selectedRepo.topics?.length > 0 && <div className="repo-topics">{selectedRepo.topics.map(topic => <span key={topic}>{topic}</span>)}</div>}<div className="repo-detail-bottom"><span><span className={`api-pip ${repoState}`}/> {repoState === 'online' ? 'DETAILS FROM GITHUB API' : repoState === 'loading' ? 'SYNCING PUBLIC DATA' : 'SHOWING LOCAL FALLBACK'}</span>{selectedRepo.homepage && <a href={selectedRepo.homepage} target="_blank" rel="noreferrer">LIVE DEMO <ArrowUpRight size={13}/></a>}</div><a className="repo-open" href={selectedRepo.html_url} target="_blank" rel="noreferrer">Open on GitHub <ArrowUpRight size={14}/></a></> : <div className="repo-loading"><span className="loader-ring"/><b>{repoState === 'offline' ? 'Could not reach GitHub.' : 'Loading repositories…'}</b><small>{repoState === 'offline' ? 'Check your connection and try again.' : 'Fetching public project metadata.'}</small></div>}</div>
    </div>
    if (id === 'skills') return <div className="skills-app"><div className="skills-head"><div><div className="pane-eyebrow">SKILL MAP <span>/</span> A LIVING TOOLKIT</div><h2>What I’m learning<br/>to <em>build with.</em></h2></div><span className="skills-count">{Object.values(skills).flat().length} SKILLS<br/>4 GROUPS</span></div><div className="skill-tabs">{Object.keys(skills).map(category => <button className={skillCategory === category ? 'selected' : ''} key={category} onClick={() => { setSkillCategory(category); setSelectedSkill(skills[category][0]) }}>{category}<span>{String(skills[category].length).padStart(2,'0')}</span></button>)}</div><div className="skill-map">{skills[skillCategory].map((skill,index) => <button key={skill} className={`skill-node ${selectedSkill === skill ? 'selected' : ''}`} style={{ '--node-delay': `${index * 35}ms` } as React.CSSProperties} onClick={() => setSelectedSkill(skill)}><span className="node-spark">{index === 0 ? '✳' : '·'}</span><b>{skill}</b><small>{skillCategory}</small></button>)}</div><div className="skill-inspector"><div className="inspector-icon"><Cpu size={16}/></div><div><span className="pane-eyebrow">SELECTED TOOL</span><b>{selectedSkill}</b><small>Part of Aman’s public GitHub profile toolkit. Select a different node to explore the map.</small></div><span className="inspector-index">{String(skills[skillCategory].indexOf(selectedSkill)+1).padStart(2,'0')} / {String(skills[skillCategory].length).padStart(2,'0')}</span></div></div>
    if (id === 'terminal') return <div className="terminal-app"><div className="terminal-banner"><span><i/> AMAN_OS COMMAND INTERPRETER</span><small>VERSION 2.6.0 · SAFE MODE</small></div><div className="terminal-log" ref={terminalOutput}>{terminalRows.map((row,index) => <div key={`${index}-${row.text}`} className={`terminal-row ${row.error ? 'error' : ''}`}>{row.prompt && <><span className="terminal-prompt">aman@workspace:~$</span><span>{row.prompt}</span></>}{row.text && <span className="terminal-output-text">{row.text}</span>}</div>)}</div><form className="terminal-input-row" onSubmit={submitTerminal}><span>aman@workspace:<b>~</b>$</span><input autoComplete="off" spellCheck="false" value={terminalInput} onChange={event => setTerminalInput(event.target.value)} placeholder="type a command..." aria-label="Enter a terminal command"/><button type="submit"><ArrowRight size={14}/></button></form><div className="terminal-help">TIP: TRY <button onClick={() => runCommand('help')}>help</button>, <button onClick={() => runCommand('projects')}>projects</button>, OR <button onClick={() => runCommand('sudo hire aman')}>sudo hire aman</button></div></div>
    if (id === 'contact') return <div className="contact-app"><div className="contact-signal"><span className="signal-orbit orbit-one"/><span className="signal-orbit orbit-two"/><div className="signal-core"><Mail size={22}/></div></div><div className="pane-eyebrow">COMMUNICATIONS <span>/</span> CHANNELS OPEN</div><h2>Let’s build<br/><em>something useful.</em></h2><p>Have a project, a problem worth solving, or a good idea to share? Pick a channel.</p><button className="contact-channel email-channel" onClick={copyEmail}><span><Mail size={15}/><b>{emailAddress}</b><small>{copied ? 'COPIED TO CLIPBOARD' : 'EMAIL · CLICK TO COPY'}</small></span>{copied ? <Check size={16}/> : <ArrowUpRight size={16}/>}</button><a className="contact-channel" href={githubProfile} target="_blank" rel="noreferrer"><span><Code2 size={15}/><b>github.com/amannarang04</b><small>CODE · REPOSITORIES · BUILDS</small></span><ExternalLink size={15}/></a><a className="contact-channel" href={linkedIn} target="_blank" rel="noreferrer"><span><UserRound size={15}/><b>LinkedIn</b><small>CONNECT · PROFESSIONAL PROFILE</small></span><ExternalLink size={15}/></a></div>
    if (id === 'control') return <div className="control-app"><div className="pane-eyebrow">CONTROL ROOM <span>/</span> DISPLAY & PERSONALIZATION</div><h2>Set the<br/><em>workspace mood.</em></h2><div className="control-section"><div className="control-label"><span>COLOR PROFILE</span><small>Change the window chrome and accent light.</small></div><div className="theme-options">{[['aurora','#69e7e1','Aurora'],['amber','#ffbd6a','Amber'],['mono','#d7e2f3','Mono']].map(([key,color,label])=><button key={key} onClick={()=>setTheme(key)} className={theme===key?'selected':''}><i style={{background:color}}/><span>{label}</span>{theme===key&&<Check size={13}/>}</button>)}</div></div><div className="control-section"><div className="control-label"><span>DESKTOP WALLPAPER</span><small>Choose a different animated backdrop.</small></div><div className="wallpaper-options">{[['orbit','01 / Orbit'],['grid','02 / Signal grid'],['waves','03 / Deep waves']].map(([key,label])=><button key={key} className={`wallpaper-swatch wallpaper-${key} ${wallpaper===key?'selected':''}`} onClick={()=>setWallpaper(key)}><span>{label}</span>{wallpaper===key&&<i><Check size={12}/></i>}</button>)}</div></div><div className="control-foot"><span><Activity size={14}/> EFFECTS RUN LOCALLY IN YOUR BROWSER</span><span>DISPLAY DRIVER · AMAN_OS</span></div></div>
    return <div className="clock-app"><div className="clock-orb"><span className="clock-halo"/><div><span>IST</span><b>{timeString.slice(0,5)}</b><small>UTC +05:30</small></div></div><div className="clock-date"><Clock3 size={15}/><span>{dateString}</span></div><div className="clock-status"><div><span className="api-pip online"/> NETWORK</div><b><Wifi size={14}/> ONLINE</b><div><span className={`api-pip ${repoState==='online'?'online':repoState==='loading'?'loading':'offline'}`}/> GITHUB DATA</div><b>{repoState==='online'?'SYNCED':repoState==='loading'?'SYNCING':'OFFLINE'}</b><div><Activity size={13}/> SESSION</div><b>{Math.floor((Date.now()-sessionStart)/60000)} MIN</b></div><div className="clock-footer">CLOCK RUNS IN REAL TIME · IST</div></div>
  }

  return <div className={`desktop-shell theme-${theme} wallpaper-${wallpaper}`} onClick={() => contextMenu && setContextMenu(null)} onContextMenu={event => { event.preventDefault(); setContextMenu({ x: event.clientX, y: event.clientY }) }}>
    <div className="wallpaper-layer" aria-hidden="true"><div className="wallpaper-glow glow-one"/><div className="wallpaper-glow glow-two"/><div className="wallpaper-grid"/><div className="wallpaper-lines"/></div>
    <header className="system-bar"><button className="system-brand" onClick={event=>{event.stopPropagation();setLauncherOpen(value=>!value)}}><span className="brand-sigil">A<span>.</span></span><b>AMAN_OS</b><span className="version-chip">2.6</span></button><div className="system-crumb"><span className="system-dot"/> PERSONAL WORKSPACE <i>/</i> {apps.find(app=>app.id===activeId)?.title.toUpperCase() ?? 'DESKTOP'}</div><div className="system-tray"><button className="tray-button network-state" onClick={event=>{event.stopPropagation();openApp('control')}} aria-label="Network and system settings"><Wifi size={14}/><span>{repoState==='online'?'ONLINE':'SYNCING'}</span></button><button className="tray-button" onClick={event=>{event.stopPropagation();openApp('clock')}}><Clock3 size={14}/><span>{timeString.slice(0,5)}</span></button><button className="tray-avatar" onClick={event=>{event.stopPropagation();openApp('about')}}>AN</button></div></header>

    <main className="desktop-area" onClick={()=>{setContextMenu(null);setSelectedIcon(null)}}>
      <div className="desktop-left-rail"><div className="desktop-greeting"><span>AM / 26</span><b>Aman’s<br/>workspace</b><small>Build something<br/>worth opening.</small><i><span className={`api-pip ${repoState==='online'?'online':repoState==='loading'?'loading':'offline'}`}/>{repoState==='online'?`${repos.length} repos synced`:'GitHub '+repoState}</i></div><div className="desktop-icons">{apps.filter(app=>app.id!=='clock').map((app,index)=><button key={app.id} className={`desktop-icon ${selectedIcon===app.id?'selected':''}`} style={{'--app-accent':app.color,'--icon-delay':`${index*45}ms`} as React.CSSProperties} onClick={event=>{event.stopPropagation();setSelectedIcon(app.id);openApp(app.id)}}><span className="desktop-icon-art">{iconFor(app.id,20)}</span><span>{app.title}</span></button>)}</div></div>
      <div className="desktop-widgets"><button className="widget-clock" onClick={()=>openApp('clock')}><span>{dateString.split(',')[0].toUpperCase()}</span><b>{timeString.slice(0,5)}</b><small>{dateString.split(',').slice(1).join(',').trim()}</small></button><button className="widget-repos" onClick={()=>openApp('projects')}><span className="widget-heading"><Folder size={13}/> GITHUB / PUBLIC</span><b>{repoState==='online'?repos.length:'—'}<small> repos</small></b><span className="widget-live"><i className={`api-pip ${repoState==='online'?'online':'loading'}`}/> {repoState==='online'?'LIVE SYNC':'CONNECTING'}</span></button></div>
      {windows.filter(item=>!item.minimized).map(item=>{const app=apps.find(value=>value.id===item.id)!;return <section key={item.id} className={`app-window ${activeId===item.id?'window-active':''} ${item.maximized?'window-maximized':''}`} style={{left:item.maximized?12:item.x,top:item.maximized?46:item.y,width:item.maximized?'calc(100vw - 24px)':item.width,height:item.maximized?'calc(100dvh - 108px)':item.height,zIndex:item.z,'--window-accent':app.color} as React.CSSProperties} onPointerDown={()=>focusWindow(item.id)}>
        <div className="window-titlebar" onPointerDown={event=>startDrag(event,item)} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag}><span className="window-app-icon">{iconFor(item.id,14)}</span><span className="window-title">{app.title}</span><span className="window-subtitle">{app.subtitle}</span><div className="window-controls"><button onClick={event=>{event.stopPropagation();minimizeWindow(item.id)}} aria-label="Minimize window"><Minus size={13}/></button><button onClick={event=>{event.stopPropagation();maximizeWindow(item.id)}} aria-label={item.maximized?'Restore window':'Maximize window'}>{item.maximized?<Square size={11}/>:<Maximize2 size={12}/>}</button><button className="close-control" onClick={event=>{event.stopPropagation();closeWindow(item.id)}} aria-label="Close window"><X size={13}/></button></div></div>
        <div className={`window-content app-${item.id}`}>{renderApp(item.id)}</div><div className="window-statusbar"><span><i className="status-square"/> {app.title.toUpperCase()}.APP</span><span>{item.id==='projects'?`${filteredRepos.length} ITEMS`:item.id==='terminal'?'SAFE SHELL':item.id==='skills'?'INTERACTIVE MAP':'READY'}</span><span className="resize-grip" onPointerDown={event=>startResize(event,item)} onPointerMove={moveResize} onPointerUp={stopResize} onPointerCancel={stopResize}><MoreHorizontal size={13}/></span></div>
      </section>})}
    </main>

    <footer className="taskbar"><button className={`start-button ${launcherOpen?'active':''}`} onClick={event=>{event.stopPropagation();setLauncherOpen(value=>!value);setQuickOpen(false)}} aria-label="Open app launcher"><LayoutGrid size={17}/></button><button className="task-search" onClick={event=>{event.stopPropagation();setQuickOpen(true);setLauncherOpen(false)}}><Search size={14}/><span>Find an app or project</span><kbd>⌘ K</kbd></button><div className="task-divider"/><div className="task-apps">{apps.filter(app=>windows.some(item=>item.id===app.id)).map(app=><button key={app.id} className={`task-app ${activeId===app.id?'active':''} ${windows.find(item=>item.id===app.id)?.minimized?'minimized':''}`} title={app.title} onClick={event=>{event.stopPropagation();const item=windows.find(value=>value.id===app.id);if(item&&!item.minimized&&activeId===app.id)minimizeWindow(app.id);else openApp(app.id)}}><span style={{color:app.color}}>{iconFor(app.id,16)}</span><i/></button>)}</div><div className="task-spacer"/><button className="task-status" onClick={event=>{event.stopPropagation();openApp('control')}}><span className="task-online"><i/> LIVE</span><span className="task-taskdate">IST · {timeString.slice(0,5)}</span></button></footer>

    {launcherOpen&&<><div className="click-catcher" onClick={()=>setLauncherOpen(false)}/><section className="launcher-panel" onClick={event=>event.stopPropagation()}><div className="launcher-header"><span className="brand-sigil">A<span>.</span></span><div><b>Aman’s workspace</b><small>Pick an app to open</small></div><button className="icon-quiet" onClick={()=>setLauncherOpen(false)}><X size={15}/></button></div><div className="launcher-grid">{apps.map(app=>{const Icon=app.icon;return <button key={app.id} onClick={()=>openApp(app.id)}><span style={{'--app-accent':app.color} as React.CSSProperties}><Icon size={18}/></span><b>{app.title}</b><small>{app.subtitle}</small></button>})}</div><div className="launcher-foot"><span>AMAN_OS · BUILD 2.6.0</span><button onClick={()=>openApp('control')}><Settings2 size={13}/> SETTINGS</button></div></section></>}
    {quickOpen&&<div className="quick-overlay" onMouseDown={event=>{if(event.target===event.currentTarget){setQuickOpen(false);setQuickQuery('')}}}><section className="quick-panel" onClick={event=>event.stopPropagation()}><div className="quick-search"><Search size={17}/><input autoFocus value={quickQuery} onChange={event=>setQuickQuery(event.target.value)} placeholder="Search apps or GitHub projects…" onKeyDown={event=>{if(event.key==='Enter'){if(quickApps[0])openApp(quickApps[0].id);else if(quickRepos[0]){setSelectedRepo(quickRepos[0]);openApp('projects')}}}}/><kbd>ESC</kbd><button className="icon-quiet" onClick={()=>setQuickOpen(false)}><X size={15}/></button></div><div className="quick-results">{quickApps.map((app,index)=>{const Icon=app.icon;return <button key={app.id} onClick={()=>openApp(app.id)}><span className="quick-result-icon" style={{color:app.color}}><Icon size={16}/></span><span><b>{app.title}</b><small>{app.subtitle}</small></span><kbd>{index===0?'↵':'OPEN'}</kbd></button>})}{quickRepos.length>0&&<div className="quick-section-label">GITHUB REPOSITORIES</div>}{quickRepos.map(repo=><button key={repo.id} onClick={()=>{setSelectedRepo(repo);openApp('projects')}}><span className="quick-result-icon" style={{color:'var(--accent)'}}><Code2 size={16}/></span><span><b>{repo.name}</b><small>{repo.language??'Repository'} · ★ {repo.stargazers_count}</small></span><kbd>VIEW</kbd></button>)}{quickApps.length===0&&quickRepos.length===0&&<p>No matches yet. Try a project name, “terminal”, or “skills”.</p>}</div><div className="quick-foot"><span><Command size={11}/> QUICK LAUNCHER</span><span>ENTER TO OPEN · ESC TO CLOSE</span></div></section></div>}
    {contextMenu&&<div className="context-menu" style={{left:Math.min(contextMenu.x,window.innerWidth-210),top:Math.min(contextMenu.y,window.innerHeight-210)}} onClick={event=>event.stopPropagation()}><div className="context-title">DESKTOP</div><button onClick={()=>{openApp('projects')}}><Folder size={14}/> Open project explorer</button><button onClick={()=>{openApp('terminal')}}><Terminal size={14}/> Open terminal</button><button onClick={()=>{openApp('control')}}><SlidersHorizontal size={14}/> Change wallpaper</button><div className="context-separator"/><button onClick={()=>setContextMenu(null)}><Monitor size={14}/> Refresh workspace</button></div>}
    <div className="desktop-hint"><span>TIP</span> OPEN AN APP · DRAG WINDOWS · TRY <kbd>⌘ K</kbd></div>
  </div>
}

export default App
