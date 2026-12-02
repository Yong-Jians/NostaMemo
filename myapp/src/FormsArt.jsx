import { ROSE, TANGERINE, SPARK, SHADOW } from './brand'

function FormsArt({
    spark = true,
    roseColor = ROSE,
    sparkColor = SPARK,
    shadowColor = SHADOW,
    className,
}) {
    return (
        <svg
            className={className}
            viewBox="0 0 436 300"
            focusable="false"
            aria-hidden="true"
        >
            <ellipse cx="226" cy="293" rx="190" ry="7" fill={shadowColor} opacity="0.2" />

            {/* Tall, slender form */}
            <path
                d="M105 290 C55 290 28 262 30 225 C32 185 62 160 72 125 C78 98 62 78 75 50 C88 22 122 22 134 48 C146 74 128 96 134 125 C142 165 178 190 180 230 C182 265 155 290 105 290 Z"
                fill={roseColor}
            />
            <ellipse cx="92" cy="60" rx="12" ry="22" transform="rotate(-20 92 60)" fill="#fff" opacity="0.22" />

            {/* Low, wide form */}
            <path
                d="M318 290 C253 290 208 270 211 238 C214 200 253 163 318 161 C383 159 428 195 425 240 C423 272 378 290 318 290 Z"
                fill={TANGERINE}
            />
            <ellipse cx="285" cy="196" rx="34" ry="12" transform="rotate(-14 285 196)" fill="#fff" opacity="0.22" />

            {spark && (
                <path
                    d="M192 146 L197.5 161.5 L213 167 L197.5 172.5 L192 188 L186.5 172.5 L171 167 L186.5 161.5 Z"
                    fill={sparkColor}
                />
            )}
        </svg>
    )
}

export default FormsArt