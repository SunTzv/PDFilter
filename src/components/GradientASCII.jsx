import React, { useEffect, useRef } from 'react';

const hexToRgb = (hex) => {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const lerpColor = (c1, c2, t) => [
  Math.round(c1[0] + (c2[0] - c1[0]) * t),
  Math.round(c1[1] + (c2[1] - c1[1]) * t),
  Math.round(c1[2] + (c2[2] - c1[2]) * t),
];

const samplePalette = (palette, t) => {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (palette.length - 1);
  const i = Math.floor(scaled);
  const frac = scaled - i;
  if (i >= palette.length - 1) return palette[palette.length - 1];
  return lerpColor(palette[i], palette[i + 1], frac);
};

const GradientASCII = ({
  colors = ['#1f1d28', '#3a3448', '#6b627f', '#2a2634'],
  shape = 'horizon',
  characters = ' .·•●',
  cellSize = 15,
  density = 0.8,
  glow = 0.3,
  depthOfField = 0.4,
  flicker = 0.3,
  scale = 1.2,
  speed = 0.6,
  gradientOpacity = 0.8,
  variation = 6,
  className = '',
  style = {},
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const palette = colors.map(hexToRgb);
    const chars = characters.length > 0 ? characters : ' .·•●';

    let animId;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const startTime = performance.now();

    const hash = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7 + variation * 17.3) * 43758.5453;
      return s - Math.floor(s);
    };

    const render = (now) => {
      const t = ((now - startTime) / 1000) * speed;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);
      const fontSize = Math.max(8, Math.round(cellSize * 0.85));
      ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < rows; r++) {
        const ny = (r / Math.max(1, rows - 1)) * 2 - 1;
        for (let c = 0; c < cols; c++) {
          const nx = (c / Math.max(1, cols - 1)) * 2 - 1;

          let field = 0;
          if (shape === 'horizon') {
            const wave = Math.sin(nx * 2.2 * scale + t * 0.7) * 0.14 + Math.cos(nx * 1.1 * scale - t * 0.45) * 0.1;
            const distFromHorizon = Math.abs(ny - 0.15 - wave);
            field = Math.max(0, 1 - distFromHorizon * (1.5 / scale));
          } else {
            const d = Math.hypot(nx, ny);
            field = Math.max(0, 1 - d * (1.1 / scale));
          }

          const n = Math.sin(nx * 3.1 + t * 0.6) * Math.cos(ny * 2.7 - t * 0.4) * 0.18;
          const flick = (hash(c, r) - 0.5) * 0.16 * flicker * (0.5 + 0.5 * Math.sin(t * 2.2 + hash(r, c) * 20));
          let energy = Math.max(0, Math.min(1, field * density + n + flick));

          if (energy < 0.08) continue;

          const charIdx = Math.min(chars.length - 1, Math.floor(energy * chars.length));
          const ch = chars[charIdx];
          if (ch === ' ') continue;

          const [cr, cg, cb] = samplePalette(palette, energy);
          const dofFade = 1 - Math.min(1, Math.abs(ny) * depthOfField * 0.65);
          const alpha = Math.min(1, energy * gradientOpacity * dofFade * (1 + glow * 0.25));

          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          ctx.fillText(ch, c * cellSize + cellSize * 0.5, r * cellSize + cellSize * 0.5);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [colors, shape, characters, cellSize, density, glow, depthOfField, flicker, scale, speed, gradientOpacity, variation]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        ...style,
      }}
      aria-hidden="true"
    />
  );
};

export default GradientASCII;
