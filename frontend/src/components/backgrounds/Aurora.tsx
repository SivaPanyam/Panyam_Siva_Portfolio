import { useEffect, useRef, useState } from 'react';
import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';

export interface AuroraProps {
  colorStops?: string[];
  amplitude?: number;
  blend?: number;
  speed?: number;
  time?: number;
  reducedMotion?: boolean;
  className?: string;
}

const VERT_WEBGL2 = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG_WEBGL2 = `#version 300 es
precision highp float;

uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
    0.5 - vec3(
      dot(x0, x0),
      dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)
    ),
    0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

struct ColorStop {
  vec3 color;
  float position;
};

#define COLOR_RAMP(colors, factor, finalColor) { \
  int index = 0; \
  for (int i = 0; i < 2; i++) { \
    ColorStop currentColor = colors[i]; \
    bool isInBetween = currentColor.position <= factor; \
    index = int(mix(float(index), float(i), float(isInBetween))); \
  } \
  ColorStop currentColor = colors[index]; \
  ColorStop nextColor = colors[index + 1]; \
  float range = nextColor.position - currentColor.position; \
  float lerpFactor = (factor - currentColor.position) / range; \
  finalColor = mix(currentColor.color, nextColor.color, lerpFactor); \
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  ColorStop colors[3];
  colors[0] = ColorStop(uColorStops[0], 0.0);
  colors[1] = ColorStop(uColorStops[1], 0.5);
  colors[2] = ColorStop(uColorStops[2], 1.0);

  vec3 rampColor;
  COLOR_RAMP(colors, uv.x, rampColor);

  float height = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uTime * 0.25)) * 0.5 * uAmplitude;
  height = exp(height);
  height = (uv.y * 2.0 - height + 0.2);
  float intensity = 0.6 * height;

  float midPoint = 0.20;
  float auroraAlpha = smoothstep(midPoint - uBlend * 0.5, midPoint + uBlend * 0.5, intensity);

  vec3 auroraColor = intensity * rampColor;

  fragColor = vec4(auroraColor * auroraAlpha, auroraAlpha);
}
`;

const VERT_WEBGL1 = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG_WEBGL1 = `
precision highp float;

uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
    0.5 - vec3(
      dot(x0, x0),
      dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)
    ),
    0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 rampFirst = mix(uColorStops[0], uColorStops[1], clamp(uv.x * 2.0, 0.0, 1.0));
  vec3 rampColor = mix(rampFirst, uColorStops[2], clamp((uv.x - 0.5) * 2.0, 0.0, 1.0));

  float height = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uTime * 0.25)) * 0.5 * uAmplitude;
  height = exp(height);
  height = (uv.y * 2.0 - height + 0.2);
  float intensity = 0.6 * height;

  float midPoint = 0.20;
  float auroraAlpha = smoothstep(midPoint - uBlend * 0.5, midPoint + uBlend * 0.5, intensity);

  vec3 auroraColor = intensity * rampColor;

  gl_FragColor = vec4(auroraColor * auroraAlpha, auroraAlpha);
}
`;

const DEFAULT_STOPS = ['#5227FF', '#7cff67', '#5227FF'];

function normalizeStops(colorStops: string[]): [number, number, number][] {
  const safe = colorStops.length > 0 ? colorStops : DEFAULT_STOPS;
  const resolved = [
    safe[0] ?? DEFAULT_STOPS[0],
    safe[1] ?? safe[0] ?? DEFAULT_STOPS[1],
    safe[2] ?? safe[1] ?? safe[0] ?? DEFAULT_STOPS[2],
  ];
  return resolved.map((hex) => {
    const c = new Color(hex);
    return [c.r, c.g, c.b];
  });
}

function getCappedDpr(): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1 : 1.5);
}

export default function Aurora({
  colorStops = DEFAULT_STOPS,
  amplitude = 1.0,
  blend = 0.5,
  speed = 1.0,
  time,
  reducedMotion = false,
  className = '',
}: AuroraProps) {
  const ctnDom = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({ colorStops, amplitude, blend, speed, time });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener?.('change', handleChange);
    return () => {
      mediaQuery.removeEventListener?.('change', handleChange);
    };
  }, []);

  const isReducedMotion = reducedMotion || prefersReducedMotion;
  const reducedMotionRef = useRef(isReducedMotion);

  const renderStaticFrameRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    propsRef.current = { colorStops, amplitude, blend, speed, time };
    reducedMotionRef.current = isReducedMotion;
    if (isReducedMotion) {
      renderStaticFrameRef.current?.();
    }
  }, [colorStops, amplitude, blend, speed, time, isReducedMotion]);

  useEffect(() => {
    const ctn = ctnDom.current;
    if (!ctn || typeof WebGLRenderingContext === 'undefined') return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        dpr: getCappedDpr(),
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    if (!gl) return;

    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.canvas.style.backgroundColor = 'transparent';
    gl.canvas.style.display = 'block';
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';

    const geometry = new Triangle(gl);
    if (geometry.attributes.uv) {
      delete geometry.attributes.uv;
    }

    const initialStops = normalizeStops(propsRef.current.colorStops);
    const program = new Program(gl, {
      vertex: renderer.isWebgl2 ? VERT_WEBGL2 : VERT_WEBGL1,
      fragment: renderer.isWebgl2 ? FRAG_WEBGL2 : FRAG_WEBGL1,
      uniforms: {
        uTime: { value: propsRef.current.time ?? 0 },
        uAmplitude: { value: propsRef.current.amplitude },
        uColorStops: { value: initialStops },
        uResolution: { value: [Math.max(1, ctn.offsetWidth), Math.max(1, ctn.offsetHeight)] },
        uBlend: { value: propsRef.current.blend },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });
    ctn.appendChild(gl.canvas);

    const syncUniforms = (elapsedSeconds: number) => {
      const current = propsRef.current;
      program.uniforms.uTime.value =
        reducedMotionRef.current ? (current.time ?? 0) : (current.time ?? elapsedSeconds * current.speed * 0.1);
      program.uniforms.uAmplitude.value = current.amplitude;
      program.uniforms.uBlend.value = current.blend;
      program.uniforms.uColorStops.value = normalizeStops(current.colorStops);
    };

    const resize = () => {
      if (!ctn) return;
      renderer.dpr = getCappedDpr();
      const width = Math.max(1, ctn.offsetWidth);
      const height = Math.max(1, ctn.offsetHeight);
      renderer.setSize(width, height);
      program.uniforms.uResolution.value = [width * renderer.dpr, height * renderer.dpr];
      if (reducedMotionRef.current) {
        syncUniforms(0);
        renderer.render({ scene: mesh });
      }
    };

    renderStaticFrameRef.current = () => {
      syncUniforms(0);
      renderer.render({ scene: mesh });
    };

    window.addEventListener('resize', resize);
    resize();

    let animateId = 0;

    const update = (t: number) => {
      if (reducedMotionRef.current || document.hidden) {
        animateId = 0;
        return;
      }
      syncUniforms(t * 0.001);
      renderer.render({ scene: mesh });
      animateId = requestAnimationFrame(update);
    };

    const startLoop = () => {
      if (reducedMotionRef.current) {
        syncUniforms(0);
        renderer.render({ scene: mesh });
        return;
      }
      if (!document.hidden && animateId === 0) {
        animateId = requestAnimationFrame(update);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animateId !== 0) {
          cancelAnimationFrame(animateId);
          animateId = 0;
        }
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      if (animateId !== 0) {
        cancelAnimationFrame(animateId);
      }
      renderStaticFrameRef.current = null;
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (gl.canvas.parentNode === ctn) {
        ctn.removeChild(gl.canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [isReducedMotion]);

  return (
    <div
      ref={ctnDom}
      aria-hidden="true"
      className={['w-full h-full', className].filter(Boolean).join(' ')}
    />
  );
}
