import { useEffect, useRef, useMemo } from 'react';
import { logger } from '@lark-apaas/client-toolkit-lite';
import './Ferrofluid.css';

const MAX_COLORS = 8;

const hexToRGB = (hex: string): [number, number, number] => {
  const c = hex.replace('#', '').padEnd(6, '0');
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return [r, g, b];
};

const prepColors = (input: string[]) => {
  const base = (input && input.length ? input : ['#4F46E5', '#06B6D4', '#E0F2FE']).slice(0, MAX_COLORS);
  const count = base.length;
  const arr: [number, number, number][] = [];
  for (let i = 0; i < MAX_COLORS; i++) arr.push(hexToRGB(base[Math.min(i, base.length - 1)]));
  const avg: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    avg[0] += arr[i][0];
    avg[1] += arr[i][1];
    avg[2] += arr[i][2];
  }
  avg[0] /= count;
  avg[1] /= count;
  avg[2] /= count;
  return { arr, count, avg };
};

const flowVec = (d: string): [number, number] => {
  switch (d) {
    case 'up': return [0, 1];
    case 'down': return [0, -1];
    case 'left': return [-1, 0];
    case 'right': return [1, 0];
    default: return [0, -1];
  }
};

const vertex = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `
precision highp float;
uniform vec3  iResolution;
uniform vec2  iMouse;
uniform float iTime;
uniform vec3  uColor0;
uniform vec3  uColor1;
uniform vec3  uColor2;
uniform vec3  uColor3;
uniform vec3  uColor4;
uniform vec3  uColor5;
uniform vec3  uColor6;
uniform vec3  uColor7;
uniform int   uColorCount;
uniform vec3  uMouseColor;
uniform vec2  uFlow;
uniform float uSpeed;
uniform float uScale;
uniform float uTurbulence;
uniform float uFluidity;
uniform float uRimWidth;
uniform float uSharpness;
uniform float uShimmer;
uniform float uGlow;
uniform float uOpacity;
uniform float uMouseEnabled;
uniform float uMouseStrength;
uniform float uMouseRadius;
varying vec2 vUv;
#define PI 3.14159265
vec3 palette(float h) {
  int count = uColorCount;
  if (count < 1) count = 1;
  int idx = int(floor(clamp(h, 0.0, 0.999999) * float(count)));
  if (idx <= 0) return uColor0;
  if (idx == 1) return uColor1;
  if (idx == 2) return uColor2;
  if (idx == 3) return uColor3;
  if (idx == 4) return uColor4;
  if (idx == 5) return uColor5;
  if (idx == 6) return uColor6;
  return uColor7;
}
float hash(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float smin(float a, float b, float k) {
  float r = exp2(-a / k) + exp2(-b / k);
  return -k * log2(r);
}
float sinlerp(float a, float b, float w) {
  return mix(a, b, (sin(w * PI - PI / 2.0) + 1.0) / 2.0);
}
float vn(vec2 p, float s, float seed) {
  vec2 cellp = floor(p / s);
  vec2 relp = mod(p, s);
  float g1 = hash(vec3(cellp, seed));
  float g2 = hash(vec3(cellp.x + 1.0, cellp.y, seed));
  float g3 = hash(vec3(cellp.x + 1.0, cellp.y + 1.0, seed));
  float g4 = hash(vec3(cellp.x, cellp.y + 1.0, seed));
  float bx = sinlerp(g1, g2, relp.x / s);
  float tx = sinlerp(g4, g3, relp.x / s);
  return sinlerp(bx, tx, relp.y / s);
}
float dbn(vec2 p, float s, float seed) {
  float o = s / 2.0;
  float n0 = vn(p, s, seed);
  float n1 = vn(p + vec2(o, o), s, seed + 0.1);
  float n2 = vn(p + vec2(-o, o), s, seed + 0.2);
  float n3 = vn(p + vec2(o, -o), s, seed + 0.3);
  float n4 = vn(p + vec2(-o, -o), s, seed + 0.4);
  return (2.0 * n0 + 1.5 * n1 + 1.25 * n2 + 1.125 * n3 + n4) / 7.0;
}
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  float ref = 700.0 / max(uScale, 0.05);
  vec2 p = fragCoord / iResolution.y * ref;
  float spd = 200.0 * uSpeed;
  float t = iTime;
  vec2 dir = uFlow;
  vec2 perp = vec2(-dir.y, dir.x);
  float distort1 = vn(p + perp * (t * spd), 60.0, 10.0) * 50.0 * uTurbulence;
  float distort2 = vn(p - perp * (t * spd), 120.0, 15.0) * 100.0 * uTurbulence;
  float peaks = dbn(p + distort1 + dir * (t * spd * 0.5), 40.0, 1.0);
  float peaks2 = dbn(p + distort2 - dir * (t * spd * 0.5), 40.0, 0.0);
  float mapeaks = smin(peaks, peaks2, max(uFluidity, 0.001));
  float mGlow = 0.0;
  if (uMouseEnabled > 0.5) {
    vec2 mp = iMouse / iResolution.y * ref;
    float md = length(p - mp) / ref;
    float rr = max(uMouseRadius, 0.02);
    mGlow = exp(-md * md / (rr * rr)) * uMouseStrength;
  }
  float band = (uRimWidth - abs((mapeaks - 0.4) * 2.0)) * 5.0;
  float ltn = clamp(band - vn(p + dir * (t * spd * 0.5), 60.0, 12.0) * uShimmer, 0.0, 1.0);
  ltn = pow(ltn, uSharpness) * uGlow;
  ltn *= clamp(1.0 - mGlow, 0.0, 1.0);
  float h = clamp(0.5 + (peaks - peaks2) * 0.8, 0.0, 1.0);
  vec3 col = palette(h);
  vec3 outc = col * ltn;
  float a = clamp(max(outc.r, max(outc.g, outc.b)), 0.0, 1.0);
  fragColor = vec4(outc, a * uOpacity);
}
void main() {
  vec4 color;
  mainImage(color, vUv * iResolution.xy);
  gl_FragColor = color;
}
`;

interface FerrofluidProps {
  className?: string;
  style?: React.CSSProperties;
  dpr?: number;
  paused?: boolean;
  colors?: string[];
  speed?: number;
  scale?: number;
  turbulence?: number;
  fluidity?: number;
  rimWidth?: number;
  sharpness?: number;
  shimmer?: number;
  glow?: number;
  flowDirection?: 'up' | 'down' | 'left' | 'right';
  opacity?: number;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  mouseRadius?: number;
  mouseDampening?: number;
  mixBlendMode?: string;
  zIndex?: number;
}

const Ferrofluid = ({
  className,
  style,
  dpr,
  paused = false,
  colors = ['#ffffff', '#ffffff', '#ffffff'],
  speed = 0.5,
  scale = 1.6,
  turbulence = 1,
  fluidity = 0.1,
  rimWidth = 0.2,
  sharpness = 2.5,
  shimmer = 1.5,
  glow = 2,
  flowDirection = 'down',
  opacity = 1,
  mouseInteraction = true,
  mouseStrength = 1,
  mouseRadius = 0.35,
  mouseDampening = 0.15,
  mixBlendMode,
  zIndex = 1,
}: FerrofluidProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const isTouch = useMemo(
    () =>
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ---------- Canvas 2D 降级方案（先启动，保证立即可见） ----------
    let cleanupFallback: (() => void) | null = null;

    const initFallback = () => {
      const canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.pointerEvents = 'none';
      container.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        logger.warn('Ferrofluid: Canvas 2D 也不可用');
        return () => {
          if (canvas.parentElement === container) container.removeChild(canvas);
        };
      }

      let running = true;
      let animId = 0;

      const resize = () => {
        const rect = container.getBoundingClientRect();
        const d = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.floor(rect.width * d);
        canvas.height = Math.floor(rect.height * d);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        ctx.setTransform(d, 0, 0, d, 0, 0);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(container);

      const rgb = hexToRGB(colors[1] || '#9D4EDD');
      const r = Math.round(rgb[0] * 255);
      const g = Math.round(rgb[1] * 255);
      const b = Math.round(rgb[2] * 255);

      const draw = (t: number) => {
        if (!running) return;
        animId = requestAnimationFrame(draw);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w <= 0 || h <= 0) return;

        ctx.clearRect(0, 0, w, h);

        const time = t * 0.0003;
        for (let i = 0; i < 6; i++) {
          const cx = w * (0.3 + 0.4 * Math.sin(time * 0.8 + i * 1.3 + 0.5));
          const cy = h * (0.3 + 0.4 * Math.cos(time * 0.6 + i * 1.1 + 0.3));
          const baseR = Math.min(w, h) * 0.35;
          const rSize = baseR * (1 + 0.2 * Math.sin(time * 1.5 + i * 0.7));
          const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, rSize);
          const alpha = (0.22 - i * 0.03) * opacity;
          gradient.addColorStop(0, `rgba(${r + 20}, ${g + 10}, ${b + 20}, ${alpha})`);
          gradient.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, ${alpha * 0.6})`);
          gradient.addColorStop(1, `rgba(${r - 30}, ${g - 20}, ${b - 30}, 0)`);
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, w, h);
        }
      };

      animId = requestAnimationFrame(draw);

      return () => {
        running = false;
        cancelAnimationFrame(animId);
        ro.disconnect();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
      };
    };

    cleanupFallback = initFallback();

    // ---------- 异步尝试 WebGL 渲染（ogl） ----------
    let webglActive = false;
    let cleanupWebGL: (() => void) | null = null;

    const initWebGL = async () => {
      // 动态 import ogl
      const ogl = await import('ogl');
      const { Renderer, Program, Mesh, Triangle } = ogl as any;

      const renderer = new Renderer({
        dpr: dpr ?? (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1),
        alpha: true,
        antialias: !isTouch,
        powerPreference: isTouch ? 'low-power' : 'high-performance',
      });

      const gl = renderer.gl;
      if (!gl) throw new Error('No GL context');

      const canvas = gl.canvas;
      gl.clearColor(0, 0, 0, 0);
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.pointerEvents = 'none';
      container.appendChild(canvas);

      const { arr, count, avg } = prepColors(colors);
      const uniforms = {
        iResolution: { value: [gl.drawingBufferWidth, gl.drawingBufferHeight, 1] as [number, number, number] },
        iMouse: { value: [0, 0] as [number, number] },
        iTime: { value: 0 },
        uColor0: { value: arr[0] },
        uColor1: { value: arr[1] },
        uColor2: { value: arr[2] },
        uColor3: { value: arr[3] },
        uColor4: { value: arr[4] },
        uColor5: { value: arr[5] },
        uColor6: { value: arr[6] },
        uColor7: { value: arr[7] },
        uColorCount: { value: count },
        uMouseColor: { value: avg },
        uFlow: { value: flowVec(flowDirection) },
        uSpeed: { value: speed },
        uScale: { value: scale },
        uTurbulence: { value: turbulence },
        uFluidity: { value: fluidity },
        uRimWidth: { value: rimWidth },
        uSharpness: { value: sharpness },
        uShimmer: { value: shimmer },
        uGlow: { value: glow },
        uOpacity: { value: opacity },
        uMouseEnabled: { value: mouseInteraction ? 1 : 0 },
        uMouseStrength: { value: mouseStrength },
        uMouseRadius: { value: mouseRadius },
      };

      const program = new Program(gl, { vertex, fragment, uniforms });
      const geometry = new Triangle(gl);
      const mesh = new Mesh(gl, { geometry, program });

      const resize = () => {
        const rect = container.getBoundingClientRect();
        renderer.setSize(rect.width, rect.height);
        uniforms.iResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight, 1];
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(container);

      const mouseTargetRef = { current: [0, 0] as [number, number] };
      let lastTimeRef = 0;

      const onPointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const sc = renderer.dpr || 1;
        const x = (e.clientX - rect.left) * sc;
        const y = (rect.height - (e.clientY - rect.top)) * sc;
        mouseTargetRef.current = [x, y];
        if (mouseDampening <= 0) {
          uniforms.iMouse.value = [x, y];
        }
      };
      if (mouseInteraction) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
      }

      let rafId = 0;
      let running = true;

      const loop = (t: number) => {
        if (!running) return;
        rafId = requestAnimationFrame(loop);
        uniforms.iTime.value = t * 0.001;
        if (mouseDampening > 0) {
          if (!lastTimeRef) lastTimeRef = t;
          const dt = (t - lastTimeRef) / 1000;
          lastTimeRef = t;
          const tau = Math.max(1e-4, mouseDampening);
          let factor = 1 - Math.exp(-dt / tau);
          if (factor > 1) factor = 1;
          const target = mouseTargetRef.current;
          const cur = uniforms.iMouse.value;
          cur[0] += (target[0] - cur[0]) * factor;
          cur[1] += (target[1] - cur[1]) * factor;
        } else {
          lastTimeRef = t;
        }
        if (!paused) {
          try {
            renderer.render({ scene: mesh });
          } catch (e) {
            logger.error('Ferrofluid: render error', String(e));
          }
        }
      };
      rafId = requestAnimationFrame(loop);
      logger.info('Ferrofluid: WebGL 渲染循环已启动');

      webglActive = true;

      cleanupWebGL = () => {
        running = false;
        cancelAnimationFrame(rafId);
        if (mouseInteraction) window.removeEventListener('pointermove', onPointerMove);
        ro.disconnect();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
        try { program.remove?.(); } catch { /* noop */ }
        try { geometry.remove?.(); } catch { /* noop */ }
        try { mesh.remove?.(); } catch { /* noop */ }
        try { renderer.destroy?.(); } catch { /* noop */ }
      };
    };

    initWebGL()
      .then(() => {
        // WebGL 成功，销毁降级方案
        if (cleanupFallback) {
          cleanupFallback();
          cleanupFallback = null;
        }
      })
      .catch((e) => {
        logger.warn('Ferrofluid: WebGL 初始化失败，保留 Canvas 2D 降级方案', String(e));
      });

    return () => {
      if (webglActive && cleanupWebGL) {
        cleanupWebGL();
      } else if (cleanupFallback) {
        cleanupFallback();
      }
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, [
    dpr, paused, colors, speed, scale, turbulence, fluidity,
    rimWidth, sharpness, shimmer, glow, flowDirection, opacity,
    mouseInteraction, mouseStrength, mouseRadius, mouseDampening, isTouch,
  ]);

  const mergedStyle = useMemo(() => ({
    zIndex,
    ...(mixBlendMode ? ({ mixBlendMode: mixBlendMode as React.CSSProperties['mixBlendMode'] }) : {}),
    ...style,
  }), [zIndex, mixBlendMode, style]);

  return (
    <div
      ref={containerRef}
      className={`ferrofluid-container ${className ?? ''}`}
      style={mergedStyle}
    />
  );
};

export default Ferrofluid;
