import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
    Billboard,
    ContactShadows,
    Environment,
    Float,
    Lightformer,
    Sparkles,
} from '@react-three/drei'
import {
    DoubleSide,
    LatheGeometry,
    MathUtils,
    Shape,
    ShapeGeometry,
    SplineCurve,
    Vector2,
} from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ROSE, TANGERINE, SPARK, SHADOW } from './brand'

/* ---------- Forms: lathe profiles + gentle asymmetry = sculptural, not geometric ---------- */
// [radius, height] control points, smoothed with a spline
const ROSE_PROFILE = [[0, 0], [0.4, 0.03], [0.64, 0.3], [0.62, 0.7], [0.44, 1.15], [0.3, 1.5], [0.38, 1.85], [0.32, 2.15], [0, 2.3]]
const TANGERINE_PROFILE = [[0, 0], [0.6, 0.02], [0.93, 0.26], [0.96, 0.6], [0.72, 0.97], [0.36, 1.13], [0, 1.14]]

function makeForm(points, { phase = 0, wobble = 0.04 } = {}) {
    const curve = new SplineCurve(points.map(([r, y]) => new Vector2(r, y)))
    const profile = curve.getPoints(48).map((p) => new Vector2(Math.max(p.x, 0), p.y))

    let geometry = new LatheGeometry(profile, 56)
    const pos = geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        const z = pos.getZ(i)
        const r = Math.hypot(x, z)
        if (r < 1e-6) continue
        const a = Math.atan2(z, x)
        const k =
            1 +
            wobble * Math.sin(a * 2 + y * 2.2 + phase) +
            wobble * 0.7 * Math.sin(a * 3 - y * 1.6 + phase * 1.7)
        pos.setX(i, Math.cos(a) * r * k)
        pos.setZ(i, Math.sin(a) * r * k)
    }

    // Weld the lathe seam and poles so shading is smooth all the way round
    geometry.deleteAttribute('uv')
    geometry.deleteAttribute('normal')
    geometry = mergeVertices(geometry, 1e-4)
    geometry.computeVertexNormals()
    return geometry
}

function makeStarGeometry() {
    const shape = new Shape()
    for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 - Math.PI / 2
        const radius = i % 2 === 0 ? 0.24 : 0.06
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius
        if (i === 0) shape.moveTo(x, y)
        else shape.lineTo(x, y)
    }
    shape.closePath()
    return new ShapeGeometry(shape)
}

/* ---------- Timeline (seconds): apart -> lean in -> spark -> drift apart ---------- */
const CYCLE = 12
const HOLD = 6 // frozen moment for reduced motion: together, spark lit

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => x * x * (3 - 2 * x)
const backOut = (x) => {
    const c1 = 1.70158
    const c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
}

function timeline(t) {
    const c = t % CYCLE

    let approach
    if (c < 4.5) approach = smooth(c / 4.5)
    else if (c < 7.5) approach = 1
    else approach = 1 - smooth((c - 7.5) / 4.5)

    let spark = 0
    if (c >= 3.8 && c < 8) spark = backOut(clamp01((c - 3.8) / 1.1))
    else if (c >= 8 && c < 8.9) spark = 1 - smooth((c - 8) / 0.9)

    return { approach, spark }
}

/* ---------- Pieces ---------- */
const REST = { rose: -1.0, tangerine: 0.85 }
const SPREAD = { rose: 0.45, tangerine: 0.55 } // how far each form starts from its resting place

// side: -1 = rose (left), 1 = tangerine (right)
function Form({ geometry, color, side, animate }) {
    const group = useRef()
    const key = side < 0 ? 'rose' : 'tangerine'

    useFrame((state) => {
        const t = animate ? state.clock.elapsedTime : HOLD
        const { approach } = timeline(t)
        const g = group.current
        const lean = 0.03 + approach * 0.09
        const sway = animate ? Math.sin(t * 0.45 + side) * 0.18 : 0

        g.position.x = REST[key] + side * (1 - approach) * SPREAD[key]
        g.position.y = 0.14 // hovers just above the floor so the shadow reads
        g.rotation.z = side * lean // both lean towards each other
        g.rotation.y = -side * approach * 0.3 + sway
    })

    return (
        <group ref={group}>
            <Float
                speed={animate ? 1.1 : 0}
                rotationIntensity={animate ? 0.12 : 0}
                floatIntensity={animate ? 0.4 : 0}
                floatingRange={[-0.05, 0.05]}
            >
                <mesh geometry={geometry}>
                    <meshPhysicalMaterial
                        color={color}
                        roughness={0.5}
                        clearcoat={0.35}
                        clearcoatRoughness={0.4}
                    />
                </mesh>
            </Float>
        </group>
    )
}

function Spark({ animate }) {
    const group = useRef()
    const star = useRef()
    const geometry = useMemo(makeStarGeometry, [])
    useEffect(() => () => geometry.dispose(), [geometry])

    useFrame((state) => {
        const t = animate ? state.clock.elapsedTime : HOLD
        const { approach, spark } = timeline(t)
        const g = group.current

        g.visible = spark > 0.01
        g.position.x = -0.185 + (1 - approach) * 0.05
        g.position.y = 1.05 + (animate ? Math.sin(t * 1.6) * 0.03 : 0)
        g.scale.setScalar(Math.max(spark * (animate ? 1 + 0.08 * Math.sin(t * 5) : 1), 0.0001))
        star.current.rotation.z = animate ? t * 0.4 : 0
    })

    return (
        <group ref={group} position={[-0.185, 1.05, 0.35]}>
            <Billboard>
                <mesh ref={star} geometry={geometry}>
                    <meshBasicMaterial color={SPARK} side={DoubleSide} />
                </mesh>
            </Billboard>
            <Sparkles
                count={10}
                scale={[1.1, 1.1, 0.6]}
                size={3}
                speed={animate ? 0.35 : 0}
                opacity={0.9}
                color={SPARK}
            />
        </group>
    )
}

function Stage({ animate, pointer }) {
    const group = useRef()
    const { width, height } = useThree((s) => s.viewport)
    const invalidate = useThree((s) => s.invalidate)

    const forms = useMemo(
        () => ({
            rose: makeForm(ROSE_PROFILE, { phase: 0.6 }),
            tangerine: makeForm(TANGERINE_PROFILE, { phase: 2.1, wobble: 0.05 }),
        }),
        []
    )
    useEffect(
        () => () => {
            forms.rose.dispose()
            forms.tangerine.dispose()
        },
        [forms]
    )

    // Tall canvas = overlay on the hero preview (pair sits bottom-left).
    // Wide canvas = its own row on tablet/mobile (pair centred and enlarged).
    const overlay = width / height < 1.1
    const fit = overlay ? Math.min(1, width / 4.6) : Math.min(1.35, (width * 0.92) / 3.45)
    const x = overlay ? -width * 0.06 : -0.075 * fit

    // Gentle parallax from the pointer position over the hero stage
    useFrame((_, dt) => {
        if (!animate) return
        const p = pointer?.current ?? { x: 0, y: 0 }
        const g = group.current
        g.rotation.y = MathUtils.damp(g.rotation.y, p.x * 0.18, 3, dt)
        g.rotation.x = MathUtils.damp(g.rotation.x, -p.y * 0.06, 3, dt)
    })

    // With reduced motion the loop is paused, so draw the held frame (twice, so shadows settle)
    useEffect(() => {
        if (animate) return
        const id = requestAnimationFrame(() => {
            invalidate()
            requestAnimationFrame(invalidate)
        })
        return () => cancelAnimationFrame(id)
    }, [animate, invalidate])

    return (
        <>
            <group ref={group} position={[x, 0, 0]} scale={fit}>
                <Form geometry={forms.rose} color={ROSE} side={-1} animate={animate} />
                <Form geometry={forms.tangerine} color={TANGERINE} side={1} animate={animate} />
                <Spark animate={animate} />
            </group>

            <ContactShadows
                position={[0, 0, 0]}
                scale={9}
                opacity={0.3}
                blur={2.8}
                far={3}
                resolution={256}
                color={SHADOW}
                frames={Infinity}
            />
        </>
    )
}

/* ---------- Hooks ---------- */
function useReducedMotion() {
    const query = '(prefers-reduced-motion: reduce)'
    const [reduced, setReduced] = useState(() => window.matchMedia(query).matches)

    useEffect(() => {
        const mq = window.matchMedia(query)
        const onChange = (e) => setReduced(e.matches)
        mq.addEventListener('change', onChange)
        return () => mq.removeEventListener('change', onChange)
    }, [])

    return reduced
}

function useOnScreen(ref) {
    const [visible, setVisible] = useState(true)

    useEffect(() => {
        const el = ref.current
        if (!el) return
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
        observer.observe(el)
        return () => observer.disconnect()
    }, [ref])

    return visible
}

/* ---------- Scene ---------- */
function HeroScene({ pointer, onReady }) {
    const root = useRef(null)
    const reduced = useReducedMotion()
    const visible = useOnScreen(root)
    const animate = !reduced

    return (
        <div ref={root} className="scene-root">
            <Canvas
                flat
                dpr={[1, 1.75]}
                camera={{ position: [0, 2.0, 8.8], fov: 30 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                frameloop={animate && visible ? 'always' : 'demand'}
                onCreated={({ camera }) => {
                    camera.lookAt(0, 2.15, 0)
                    requestAnimationFrame(() => requestAnimationFrame(onReady))
                }}
            >
                {/* Soft, warm studio light baked once: no HDR download, no per-frame cost */}
                <Environment resolution={128} frames={1}>
                    <Lightformer form="rect" intensity={2.2} color="#fff1e4" position={[-2, 5, 4]} scale={[8, 3, 1]} />
                    <Lightformer form="rect" intensity={1.1} color="#ffd9c2" position={[-5, 1.5, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
                    <Lightformer form="rect" intensity={0.9} color="#f6c4d4" position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
                    <Lightformer form="circle" intensity={0.8} color="#ffffff" position={[0, -2, 5]} scale={4} />
                </Environment>
                <ambientLight intensity={0.5} />

                <Stage animate={animate} pointer={pointer} />
            </Canvas>
        </div>
    )
}

export default HeroScene