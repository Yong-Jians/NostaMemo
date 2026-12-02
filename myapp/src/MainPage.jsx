import './App.css'
import './MainPage.css'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Video, Mic, SkipForward, Heart } from 'lucide-react'
import logo from './assets/Icon.png'
import HeroVisual from './HeroVisual'
import FormsArt from './FormsArt'

const ICON = { size: 18, strokeWidth: 1.75, 'aria-hidden': true }

const STEPS = [
    {
        title: 'Press start',
        text: 'Your camera turns on. There is nothing to sign up for.',
    },
    {
        title: 'Meet someone',
        text: 'You are matched with a stranger at random and connected straight away.',
    },
    {
        title: 'Stay or skip',
        text: 'Keep talking if it is going well. Skip if it is not, and the next person is a click away.',
    },
]

/* Fades content in once, when it first scrolls into view */
function Reveal({ as: Tag = 'div', className = '', delay = 0, children }) {
    const ref = useRef(null)
    const [shown, setShown] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (!el || !('IntersectionObserver' in window)) {
            setShown(true)
            return
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true)
                    observer.disconnect()
                }
            },
            { threshold: 0.15 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    return (
        <Tag
            ref={ref}
            className={`reveal${shown ? ' is-in' : ''} ${className}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </Tag>
    )
}

function SiteHeader() {
    const navigate = useNavigate()

    return (
        <header className="site-header">
            <div className="page site-header-inner">
                <Link to="/" className="brand" aria-label="NostaMemo home">
                    <span className="brand-mark">
                        <img src={logo} alt="" className="brand-logo" />
                    </span>
                    <span className="brand-name">NostaMemo</span>
                </Link>

                <nav className="nav" aria-label="Primary">
                    <a className="nav-link" href="#how">How it works</a>
                    <a className="nav-link" href="#mutual">Mutual likes</a>
                    <button
                        className="btn btn--secondary btn--sm"
                        onClick={() => navigate('/VideoCall')}
                    >
                        Start chatting
                    </button>
                </nav>
            </div>
        </header>
    )
}

/* Illustrative feed: flat silhouette in a room. Swap for a real screenshot once /VideoCall is final. */
function Feed({ wall, light, figure, desk, cx, windowX }) {
    return (
        <svg
            className="feed"
            viewBox="0 0 100 125"
            preserveAspectRatio="xMidYMax slice"
            focusable="false"
        >
            <rect width="100" height="125" fill={wall} />
            <rect x={windowX} y="14" width="22" height="30" fill={light} />
            <circle cx={cx} cy="50" r="12" fill={figure} />
            <path
                d={`M${cx - 32} 125 C${cx - 32} 94 ${cx - 18} 86 ${cx} 86 C${cx + 18} 86 ${cx + 32} 94 ${cx + 32} 125 Z`}
                fill={figure}
            />
            <rect y="106" width="100" height="19" fill={desk} />
        </svg>
    )
}

/* Illustrative only: keep labels and controls in sync with the real ones on /VideoCall */
function ChatPreview() {
    return (
        <div className="preview" aria-hidden="true">
            <div className="preview-stage">
                <Feed wall="#F1D6D9" light="#FBEBE0" figure="#B9677F" desk="#E5BFC4" cx={44} windowX={68} />
                <span className="chip chip--remote">
                    <span className="status-dot" /> Someone new
                </span>

                <div className="pip">
                    <Feed wall="#FFDCC0" light="#FFF1E4" figure="#CC8450" desk="#F2C29C" cx={54} windowX={12} />
                    <span className="chip chip--local">You</span>
                </div>
            </div>

            <div className="preview-bar">
                <span className="icon-btn"><Video {...ICON} /></span>
                <span className="icon-btn"><Mic {...ICON} /></span>
                <div className="preview-bar-end">
                    <span className="btn btn--secondary">
                        <SkipForward {...ICON} /> Skip
                    </span>
                    <span className="btn btn--like">
                        <Heart {...ICON} /> Like
                    </span>
                </div>
            </div>
        </div>
    )
}

/* Hatched line-art spark: the brand's connection motif, echoing the 3D spark */
function HatchSpark() {
    return (
        <svg className="hatch" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <defs>
                <pattern
                    id="hatch-lines"
                    width="9"
                    height="9"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(35)"
                >
                    <line x1="0" y1="0" x2="0" y2="9" stroke="#fff" strokeWidth="2" />
                </pattern>
            </defs>
            <path
                d="M100 4 L124 76 L196 100 L124 124 L100 196 L76 124 L4 100 L76 76 Z"
                fill="url(#hatch-lines)"
                stroke="#fff"
                strokeWidth="2"
                strokeLinejoin="round"
            />
        </svg>
    )
}

/* Preview + 3D pair share one stage so they can overlap. The scene is a pointer-transparent overlay. */
function HeroStage() {
    const stage = useRef(null)
    const pointer = useRef({ x: 0, y: 0 })

    useEffect(() => {
        const el = stage.current
        if (!el) return

        const onMove = (e) => {
            const rect = el.getBoundingClientRect()
            pointer.current.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1))
            pointer.current.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1))
        }
        const onLeave = () => {
            pointer.current.x = 0
            pointer.current.y = 0
        }

        el.addEventListener('pointermove', onMove)
        el.addEventListener('pointerleave', onLeave)
        return () => {
            el.removeEventListener('pointermove', onMove)
            el.removeEventListener('pointerleave', onLeave)
        }
    }, [])

    return (
        <div className="hero-stage" ref={stage}>
            <HatchSpark />
            <div className="hero-preview">
                <ChatPreview />
            </div>
            <HeroVisual pointer={pointer} />
        </div>
    )
}

function Hero({ onlineCount }) {
    const navigate = useNavigate()

    return (
        <section className="hero">
            <div className="hero-copy">
                <h1 className="hero-title">
                    Talk to <em>someone new</em>, instantly.
                </h1>
                <p className="hero-sub">
                    Random video chat with people around the world. Skip when it isn’t clicking.
                    Like when it is.
                </p>

                <div>
                    <button className="btn btn--primary" onClick={() => navigate('/VideoCall')}>
                        Start chatting
                        <ArrowRight className="btn-icon" {...ICON} />
                    </button>
                </div>

                <p className="hero-meta">
                    {typeof onlineCount === 'number' && (
                        <>
                            <span className="status-dot" />
                            <span>{onlineCount.toLocaleString()} online now</span>
                            <span className="sep" aria-hidden="true">·</span>
                        </>
                    )}
                    <span>No account needed. 18+ only.</span>
                </p>
            </div>

            <HeroStage />
        </section>
    )
}

function HowItWorks() {
    return (
        <section className="how" id="how">
            <div className="page">
                <Reveal as="h2" className="section-title">How it works</Reveal>
                <ol className="steps">
                    {STEPS.map((step, i) => (
                        <Reveal as="li" className="step" key={step.title} delay={i * 90}>
                            <span className="step-num">{i + 1}</span>
                            <h3 className="step-title">{step.title}</h3>
                            <p className="step-text">{step.text}</p>
                        </Reveal>
                    ))}
                </ol>
            </div>
        </section>
    )
}

function Mutual() {
    const navigate = useNavigate()

    return (
        <section className="mutual" id="mutual">
            <div className="page mutual-grid">
                <Reveal className="mutual-art">
                    <FormsArt />
                </Reveal>

                <Reveal className="mutual-copy" delay={80}>
                    <h2 className="section-title">
                        Interest that goes <em>both ways</em>
                    </h2>
                    <p className="mutual-lead">
                        Like someone you enjoyed talking to. If they like you back, it is
                        mutual, and you both know it.
                    </p>
                    <p className="mutual-text">
                        No scrolling through profiles. You meet first, then decide.
                    </p>
                    <button className="btn btn--accent" onClick={() => navigate('/VideoCall')}>
                        Start chatting
                        <ArrowRight className="btn-icon" {...ICON} />
                    </button>
                </Reveal>
            </div>
        </section>
    )
}

function PageFooter() {
    return (
        <footer className="footer">
            <div className="page">
                <div className="footer-inner">
                    <span className="footer-brand">NostaMemo</span>
                    <span>By joining, you agree to be respectful. You must be 18 or older.</span>
                </div>
            </div>
        </footer>
    )
}

function MainPage() {
    return (
        <div className="main">
            <main>
                <div className="hero-band">
                    <div className="page">
                        <Hero />
                    </div>
                </div>
            </main>
            <PageFooter />
        </div>
    )
}

export default MainPage