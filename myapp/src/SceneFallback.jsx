const PINK = '#D2789B'
const ORANGE = '#FF9A4D'
const HEART = '#C9507C'

function SceneFallback() {
    return (
        <div className="hero-fallback" aria-hidden="true">
            <svg viewBox="0 0 400 400" focusable="false">
                <rect x="52" y="136" width="136" height="100" rx="32" fill={PINK} />
                <path d="M78 226 L58 266 L112 236 Z" fill={PINK} />

                <rect x="212" y="164" width="136" height="100" rx="32" fill={ORANGE} />
                <path d="M322 254 L342 294 L288 264 Z" fill={ORANGE} />

                <path
                    d="M200 232 C172 208 172 178 192 178 C198 178 200 186 200 186 C200 186 202 178 208 178 C228 178 228 208 200 232 Z"
                    fill={HEART}
                />
            </svg>
        </div>
    )
}

export default SceneFallback