import { Component, lazy, Suspense, useEffect, useState } from 'react'
import FormsArt from './FormsArt'

// add near the top
import { BLUSH, SPARK_LIGHT, SHADOW_RED } from './brand'

// replace <FormsArt /> inside .hero-fallback with:


const HeroScene = lazy(() => import('./HeroScene'))

function canUseWebGL() {
    try {
        const canvas = document.createElement('canvas')
        return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    } catch {
        return false
    }
}

class SceneBoundary extends Component {
    state = { failed: false }
    static getDerivedStateFromError() {
        return { failed: true }
    }
    render() {
        return this.state.failed ? null : this.props.children
    }
}

function HeroVisual({ pointer }) {
    const [enabled, setEnabled] = useState(false)
    const [ready, setReady] = useState(false)

    // Fetch the 3D chunk only when the browser is idle, and only if it can run it
    useEffect(() => {
        if (!canUseWebGL() || navigator.connection?.saveData) return

        const start = () => setEnabled(true)
        if ('requestIdleCallback' in window) {
            const id = requestIdleCallback(start, { timeout: 1500 })
            return () => cancelIdleCallback(id)
        }
        const id = setTimeout(start, 400)
        return () => clearTimeout(id)
    }, [])

    return (
        <div
            className={`hero-visual${ready ? ' is-ready' : ''}`}
            role="img"
            aria-label="Two sculptural forms, one rose and one tangerine, leaning towards each other with a spark between them"
        >
            <div className="hero-fallback">
                <FormsArt roseColor={BLUSH} sparkColor={SPARK_LIGHT} shadowColor={SHADOW_RED} />
            </div>

            {enabled && (
                <SceneBoundary>
                    <Suspense fallback={null}>
                        <div className="hero-canvas">
                            <HeroScene pointer={pointer} onReady={() => setReady(true)} />
                        </div>
                    </Suspense>
                </SceneBoundary>
            )}
        </div>
    )
}

export default HeroVisual