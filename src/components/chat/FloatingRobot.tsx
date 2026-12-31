import { useEffect, useRef, useState } from 'react';

interface FloatingRobotProps {
  /** Compact variant for embedding inside the chat header, disabling floating wave/ring. */
  compact?: boolean;
  className?: string;
}

const WAVE_INTERVAL_MS = 5000;
const WAVE_DURATION_MS = 1800;

export function FloatingRobot({ compact = false, className = '' }: FloatingRobotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const faceGroupRef = useRef<SVGGElement>(null);
  const headTiltRef = useRef<SVGGElement>(null);
  const targetOffsetRef = useRef({ x: 0, y: 0 });
  const currentOffsetRef = useRef({ x: 0, y: 0 });
  const [isWaving, setIsWaving] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  // Trigger the "Hi" wave action every 5 seconds.
  useEffect(() => {
    if (compact) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let timeoutId: number | undefined;

    const triggerWave = () => {
      setIsWaving(true);
      timeoutId = window.setTimeout(() => {
        setIsWaving(false);
      }, WAVE_DURATION_MS);
    };

    const intervalId = window.setInterval(triggerWave, WAVE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [compact]);

  // Subtle natural eye blink every ~4-6 seconds (offset from the wave).
  useEffect(() => {
    if (compact) return;

    let blinkTimeout: number | undefined;
    let nextBlinkTimeout: number | undefined;

    const scheduleBlink = () => {
      const delay = 3600 + Math.random() * 2400;
      nextBlinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        blinkTimeout = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, delay);
    };

    scheduleBlink();

    return () => {
      if (blinkTimeout !== undefined) window.clearTimeout(blinkTimeout);
      if (nextBlinkTimeout !== undefined) window.clearTimeout(nextBlinkTimeout);
    };
  }, [compact]);

  // Smooth cursor-tracking eyes & subtle head micro-parallax.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const maxEyeX = 8.5;
    const maxEyeY = 5.5;
    let rafId = 0;

    const updateTarget = (clientX: number, clientY: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Approximate visor center inside the SVG viewBox.
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * (compact ? 0.5 : 0.38);

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const distance = Math.hypot(dx, dy);

      if (distance < 1) {
        targetOffsetRef.current = { x: 0, y: 0 };
        return;
      }

      // Smooth saturation so nearby cursor movement feels responsive
      // while distant movement points accurately toward the cursor.
      const strength = Math.min(1, distance / 180);
      const angle = Math.atan2(dy, dx);
      targetOffsetRef.current = {
        x: Math.cos(angle) * maxEyeX * strength,
        y: Math.sin(angle) * maxEyeY * strength,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      updateTarget(event.clientX, event.clientY);
    };

    const onPointerLeave = () => {
      targetOffsetRef.current = { x: 0, y: 0 };
    };

    const tick = () => {
      const cur = currentOffsetRef.current;
      const tgt = targetOffsetRef.current;
      const ease = 0.16;

      cur.x += (tgt.x - cur.x) * ease;
      cur.y += (tgt.y - cur.y) * ease;

      if (faceGroupRef.current) {
        faceGroupRef.current.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
      }
      if (headTiltRef.current) {
        const tiltDeg = (cur.x / maxEyeX) * 4;
        const headShiftX = (cur.x / maxEyeX) * 1.4;
        const headShiftY = (cur.y / maxEyeY) * 1.1;
        headTiltRef.current.style.transform = `translate3d(${headShiftX.toFixed(2)}px, ${headShiftY.toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [compact]);

  const idPrefix = compact ? 'robot-mini' : 'robot-float';

  return (
    <div
      ref={containerRef}
      className={`relative select-none ${compact ? 'size-full' : 'size-full'} ${className}`}
    >
      {/* Cute "Hi!" speech bubble that pops up every 5 seconds */}
      {!compact && isWaving && (
        <span
          aria-hidden="true"
          className="robot-hi-bubble pointer-events-none absolute -top-2 -left-8 z-10 rounded-full border border-accent/40 bg-surface px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-accent shadow-md shadow-accent/20"
        >
          Hi!
        </span>
      )}

      <svg
        viewBox={compact ? '20 12 120 112' : '0 0 160 190'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible drop-shadow-[0_10px_18px_rgba(2,132,199,0.22)]"
        aria-hidden="true"
      >
        <defs>
          {/* Glossy white head sphere gradient */}
          <radialGradient id={`${idPrefix}-head`} cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#f1f5f9" />
            <stop offset="78%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>

          {/* Glossy white torso gradient */}
          <radialGradient id={`${idPrefix}-torso`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#eef2f7" />
            <stop offset="82%" stopColor="#c6d1df" />
            <stop offset="100%" stopColor="#8fa0b5" />
          </radialGradient>

          {/* White arm gradient */}
          <radialGradient id={`${idPrefix}-arm`} cx="35%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="52%" stopColor="#e6edf5" />
            <stop offset="88%" stopColor="#b4c2d3" />
            <stop offset="100%" stopColor="#8697ac" />
          </radialGradient>

          {/* Ear pod outer gradient */}
          <linearGradient id={`${idPrefix}-ear`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="55%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#7c8ea4" />
          </linearGradient>

          {/* Ear glowing ring */}
          <linearGradient id={`${idPrefix}-ear-glow`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="55%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>

          {/* Deep glossy black visor */}
          <radialGradient id={`${idPrefix}-visor`} cx="50%" cy="46%" r="64%">
            <stop offset="0%" stopColor="#121c2a" />
            <stop offset="52%" stopColor="#070b12" />
            <stop offset="100%" stopColor="#020408" />
          </radialGradient>

          {/* Glass reflection across top-left of visor */}
          <linearGradient id={`${idPrefix}-glass`} x1="15%" y1="0%" x2="72%" y2="82%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="35%" stopColor="#cbd5e1" stopOpacity="0.16" />
            <stop offset="62%" stopColor="#ffffff" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Glowing cyan eye fill */}
          <radialGradient id={`${idPrefix}-eye`} cx="48%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#f0fdff" />
            <stop offset="45%" stopColor="#93e9ff" />
            <stop offset="85%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </radialGradient>

          {/* Glowing antenna orb */}
          <radialGradient id={`${idPrefix}-orb`} cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#dbeafe" />
            <stop offset="80%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#38bdf8" />
          </radialGradient>

          {/* Dark shoulder/neck joints */}
          <linearGradient id={`${idPrefix}-joint`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Hover ring gradient */}
          <linearGradient id={`${idPrefix}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>

          {/* Soft glow filter for eyes & smile */}
          <filter id={`${idPrefix}-glow`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Soft glow for hover ring */}
          <filter id={`${idPrefix}-ring-glow`} x="-35%" y="-80%" width="170%" height="260%">
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Clip path inside visor so eyes never escape screen bounds */}
          <clipPath id={`${idPrefix}-visor-clip`}>
            <rect x="40" y="54" width="80" height="54" rx="23" />
          </clipPath>
        </defs>

        {/* Glowing hover ring below the floating robot */}
        {!compact && (
          <g className="robot-ring-pulse" style={{ transformOrigin: '80px 172px' }}>
            <ellipse
              cx="80"
              cy="172"
              rx="25"
              ry="6.5"
              stroke={`url(#${idPrefix}-ring)`}
              strokeWidth="3.5"
              fill="rgba(56, 189, 248, 0.14)"
              filter={`url(#${idPrefix}-ring-glow)`}
            />
            <ellipse
              cx="80"
              cy="172"
              rx="25"
              ry="6.5"
              stroke="#e0f2fe"
              strokeWidth="1"
              opacity="0.7"
            />
          </g>
        )}

        {/* Main floating robot body */}
        <g className={compact ? '' : 'robot-float-bob'}>
          <g
            className={!compact && isWaving ? 'robot-happy-tilt' : ''}
            style={{ transformOrigin: '80px 128px' }}
          >
            {/* Torso & arms (omitted in compact avatar mode) */}
            {!compact && (
              <g>
                {/* Left dark shoulder socket */}
                <ellipse
                  cx="51"
                  cy="127"
                  rx="8.5"
                  ry="10.5"
                  transform="rotate(20 51 127)"
                  fill={`url(#${idPrefix}-joint)`}
                />

                {/* Right dark shoulder socket */}
                <ellipse
                  cx="109"
                  cy="127"
                  rx="8.5"
                  ry="10.5"
                  transform="rotate(-20 109 127)"
                  fill={`url(#${idPrefix}-joint)`}
                />

                {/* Left Arm (viewer's left) - raises and waves "Hi!" */}
                <g
                  className={isWaving ? 'robot-arm-wave' : 'robot-arm-idle-left'}
                  style={{ transformOrigin: '50px 126px' }}
                >
                  <path
                    d="M52 120 C44 123 36 138 35 151 C34.5 156 39 158 43 155 C48 151 54 139 55 129 C55.5 124 54.5 120.5 52 120 Z"
                    fill={`url(#${idPrefix}-arm)`}
                  />
                  {/* Subtle arm seam */}
                  <path
                    d="M40 137 C44 138 49 138 52 135.5"
                    stroke="#94a3b8"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  {/* Specular highlight */}
                  <path
                    d="M44 127 C40.5 133 38.5 141 38.5 147"
                    stroke="#ffffff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                </g>

                {/* Right Arm (viewer's right) */}
                <g
                  className={isWaving ? 'robot-arm-happy-right' : 'robot-arm-idle-right'}
                  style={{ transformOrigin: '110px 126px' }}
                >
                  <path
                    d="M108 120 C116 123 124 138 125 151 C125.5 156 121 158 117 155 C112 151 106 139 105 129 C104.5 124 105.5 120.5 108 120 Z"
                    fill={`url(#${idPrefix}-arm)`}
                  />
                  {/* Subtle arm seam */}
                  <path
                    d="M120 137 C116 138 111 138 108 135.5"
                    stroke="#94a3b8"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  {/* Specular highlight */}
                  <path
                    d="M114 127 C117.5 133 119.5 141 119.5 147"
                    stroke="#ffffff"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    opacity="0.38"
                  />
                </g>

                {/* Lower hover tail cap */}
                <path
                  d="M62 148 C65 159 95 159 98 148 Z"
                  fill={`url(#${idPrefix}-torso)`}
                />
                {/* Dark seam between lower cap and torso */}
                <path
                  d="M61.5 148 C69 152.5 91 152.5 98.5 148"
                  stroke="#334155"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />

                {/* Main glossy white torso */}
                <path
                  d="M52 122 C52 110 108 110 108 122 C108 138 103 147 97 149 C88 152 72 152 63 149 C57 147 52 138 52 122 Z"
                  fill={`url(#${idPrefix}-torso)`}
                />
                {/* Subtle panel seam on torso */}
                <path
                  d="M84 149.5 C88 140 94 132 103.5 131"
                  stroke="#94a3b8"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  opacity="0.5"
                />
                {/* Chest soft highlight */}
                <ellipse
                  cx="71"
                  cy="126"
                  rx="11"
                  ry="8"
                  transform="rotate(-14 71 126)"
                  fill="#ffffff"
                  opacity="0.5"
                />

                {/* Neck collar ring */}
                <ellipse cx="80" cy="113" rx="19" ry="5.2" fill={`url(#${idPrefix}-joint)`} />
                <ellipse cx="80" cy="111.5" rx="17.5" ry="4" fill="#0f172a" />
              </g>
            )}

            {/* Head group with subtle cursor-follow tilt */}
            <g ref={headTiltRef} style={{ transformOrigin: '80px 80px' }}>
              {/* Antenna */}
              <g className={compact ? '' : 'robot-orb-pulse'} style={{ transformOrigin: '86px 23px' }}>
                {/* Antenna base dome */}
                <ellipse cx="82" cy="40" rx="8.5" ry="4.5" fill="#cbd5e1" />
                <path d="M74.5 40 C75.5 34.5 88.5 34.5 89.5 40 Z" fill={`url(#${idPrefix}-head)`} />
                {/* Curved stem */}
                <path
                  d="M82 36 Q84 29 86 23"
                  stroke="#cbd5e1"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d="M82 36 Q84 29 86 23"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Glowing antenna tip orb */}
                <circle
                  cx="86"
                  cy="21"
                  r="5.2"
                  fill={`url(#${idPrefix}-orb)`}
                  filter={`url(#${idPrefix}-glow)`}
                />
                <circle cx="84.4" cy="19.5" r="1.6" fill="#ffffff" opacity="0.95" />
              </g>

              {/* Left ear pod */}
              <ellipse cx="32.5" cy="80" rx="7.5" ry="16" fill={`url(#${idPrefix}-ear)`} />
              <ellipse
                cx="30.8"
                cy="80"
                rx="4.2"
                ry="11.5"
                fill="none"
                stroke={`url(#${idPrefix}-ear-glow)`}
                strokeWidth="2.1"
                opacity="0.8"
              />

              {/* Right ear pod */}
              <ellipse cx="127.5" cy="80" rx="7.5" ry="16" fill={`url(#${idPrefix}-ear)`} />
              <ellipse
                cx="129.2"
                cy="80"
                rx="4.2"
                ry="11.5"
                fill="none"
                stroke={`url(#${idPrefix}-ear-glow)`}
                strokeWidth="2.1"
                opacity="0.85"
              />
              <ellipse
                cx="126.5"
                cy="80"
                rx="5.2"
                ry="13"
                fill="#e2e8f0"
                opacity="0.9"
              />
              <ellipse
                cx="128.4"
                cy="80"
                rx="3.4"
                ry="9.5"
                fill="none"
                stroke="#7dd3fc"
                strokeWidth="1.5"
                opacity="0.85"
              />

              {/* Helmet / Head sphere */}
              <path
                d="M32 79 C32 51 52 37 80 37 C108 37 128 51 128 79 C128 103 108 114 80 114 C52 114 32 103 32 79 Z"
                fill={`url(#${idPrefix}-head)`}
              />

              {/* Top-left helmet specular sheen */}
              <ellipse
                cx="61"
                cy="47"
                rx="16"
                ry="6"
                transform="rotate(-14 61 47)"
                fill="#ffffff"
                opacity="0.65"
              />

              {/* Outer visor bezel */}
              <rect
                x="37.5"
                y="51.5"
                width="85"
                height="59"
                rx="25.5"
                fill="#1f2937"
              />
              <rect
                x="38.5"
                y="52.5"
                width="83"
                height="57"
                rx="24.5"
                fill="#0b111b"
              />

              {/* Glossy black visor screen */}
              <rect
                x="40"
                y="54"
                width="80"
                height="54"
                rx="23"
                fill={`url(#${idPrefix}-visor)`}
              />

              {/* Clipped inner face (cursor-tracking eyes + smile) */}
              <g clipPath={`url(#${idPrefix}-visor-clip)`}>
                <g ref={faceGroupRef}>
                  <g filter={`url(#${idPrefix}-glow)`}>
                    {/* Left glowing eye */}
                    <g
                      style={{
                        transformOrigin: '60px 79px',
                        transform: isBlinking
                          ? 'scaleY(0.12)'
                          : isWaving && !compact
                            ? 'scale(1.06, 0.92)'
                            : 'scale(1, 1)',
                        transition: 'transform 120ms ease-out',
                      }}
                    >
                      <rect
                        x="53.5"
                        y="69.5"
                        width="13"
                        height="19"
                        rx="6.5"
                        fill={`url(#${idPrefix}-eye)`}
                      />
                    </g>

                    {/* Right glowing eye */}
                    <g
                      style={{
                        transformOrigin: '100px 79px',
                        transform: isBlinking
                          ? 'scaleY(0.12)'
                          : isWaving && !compact
                            ? 'scale(1.06, 0.92)'
                            : 'scale(1, 1)',
                        transition: 'transform 120ms ease-out',
                      }}
                    >
                      <rect
                        x="93.5"
                        y="69.5"
                        width="13"
                        height="19"
                        rx="6.5"
                        fill={`url(#${idPrefix}-eye)`}
                      />
                    </g>

                    {/* Glowing cyan smile */}
                    <path
                      d={
                        isWaving && !compact
                          ? 'M70 92.5 Q80 101 90 92.5'
                          : 'M72.5 93 Q80 99 87.5 93'
                      }
                      stroke="#7dd3fc"
                      strokeWidth="3.1"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d={
                        isWaving && !compact
                          ? 'M70 92.5 Q80 101 90 92.5'
                          : 'M72.5 93 Q80 99 87.5 93'
                      }
                      stroke="#e0f2fe"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
                </g>

                {/* Diagonal glass glare over the visor */}
                <path
                  d="M36 52 H92 L58 112 H36 Z"
                  fill={`url(#${idPrefix}-glass)`}
                />
                {/* Soft crisp upper rim highlight on visor */}
                <path
                  d="M54 55.5 H96"
                  stroke="#ffffff"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.3"
                />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
