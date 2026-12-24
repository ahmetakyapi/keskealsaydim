import { COLUMNS, type Ridge } from '@/lib/ridge';

/**
 * Paints ridges as a layered landscape: every face is cut into flat strata
 * that follow its edge and grow lighter towards the foot. No blur anywhere.
 *
 * One WebGL context serves every scene in the app. It draws off-screen and is
 * copied into each scene's own 2D canvas, because browsers drop contexts when
 * a page opens many of them. Nothing runs unless a scene asks for a frame.
 */

export const MAX_RIDGES = 8;

export interface SceneRidge {
  heights: Ridge;
  /** 0 far away … 1 closest: ink strength and how much it follows the pointer. */
  near: number;
  /** The line colour this land belongs to. */
  tint?: 'a' | 'b';
  /** Stops at `today`; far ridges run the full width. */
  ends?: boolean;
}

export interface SceneFrame {
  /** Far to near. */
  ridges: SceneRidge[];
  today: number;
  sun: [number, number];
  /** Ends on a clean edge instead of running into the page. */
  framed: boolean;
  /** Pointer or scroll offset, about -1 … 1. */
  drift: [number, number];
}

type Rgb = [number, number, number];
export type ScenePalette = Record<
  'skyTop' | 'skyLow' | 'inkFar' | 'inkNear' | 'sun' | 'mist' | 'tintA' | 'tintB',
  Rgb
>;

const VERTEX = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
#define STEP .042
in vec2 uv; out vec4 color;
uniform sampler2D heights;
uniform vec2 size, sun, drift;
uniform float today, melt;
uniform int count;
uniform vec4 ridge[${MAX_RIDGES}]; // near, tint, ends
uniform vec3 skyTop, skyLow, inkFar, inkNear, sunColor, mist, tintA, tintB;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

float at(int row, float x){
  float c = clamp(x, 0., 1.) * ${COLUMNS - 1}.;
  int i = int(c);
  return mix(texelFetch(heights, ivec2(i, row), 0).r,
             texelFetch(heights, ivec2(min(i + 1, ${COLUMNS - 1}), row), 0).r, fract(c));
}

void main(){
  float ratio = size.x / size.y;
  float px = 1. / size.y;

  // Near to far, stopping at the first solid face: what is hidden costs nothing.
  vec3 col = vec3(0.);
  float open = 1.;
  for (int i = count - 1; i >= 0 && open > .004; i--) {
    if (ridge[i].z > .5 && uv.x > today + px) continue;
    float near = ridge[i].x;
    float x = uv.x + drift.x * near * .008;
    float lift = drift.y * near * .006;
    float below = at(i, x) + lift - uv.y;
    if (below < -px) continue;

    // Strata: the edge repeats down the face, rounder with every layer, each
    // one a flat step lighter. All of it is drawn at the screen's own pixels.
    float w = .004 + max(below, 0.) * .11;
    float left = at(i, x - w), right = at(i, x + w);
    float smoothed = (at(i, x - w * 3.) + at(i, x - w * 2.) + left + at(i, x) +
                      right + at(i, x + w * 2.) + at(i, x + w * 3.)) / 7.;
    float slope = (right - left) / (2. * w * ratio);
    float layer = max(0., smoothed + lift - uv.y) / STEP;
    float edge = px / STEP * sqrt(1. + slope * slope);
    float band = floor(layer) + smoothstep(1. - edge, 1., fract(layer));

    vec3 ink = mix(inkFar, inkNear, near);
    vec3 tint = ridge[i].y > 1.5 ? tintB : tintA;
    if (ridge[i].y > .5) ink = mix(ink, tint, ridge[i].y > 1.5 ? .54 : .15);
    vec3 body = mix(mist, ink, pow(mix(.8, .87, near), band));

    float ends = ridge[i].z > .5 ? smoothstep(today + .5 / size.x, today - .5 / size.x, uv.x) : 1.;
    float cover = smoothstep(-px, px, below) * ends;
    col += body * cover * open;
    open *= 1. - cover;
  }

  if (open > .004) {
    vec3 sky = mix(skyLow, skyTop, smoothstep(.25, 1., uv.y));
    float away = length((uv - sun - drift * .006) * vec2(ratio, 1.));
    sky = mix(sky, sunColor, .2 * exp(-away * 2.6));
    sky = mix(sky, sunColor, smoothstep(.062 + px, .062 - px, away));
    col += sky * open;
  }

  // The foot runs into the page's own ground, unless the scene is a picture.
  col = mix(col, mist, smoothstep(.15, .06, uv.y) * melt);
  col += (hash(uv * size) - .5) / 255.;
  color = vec4(col, 1.);
}`;

const UNIFORMS = [
  'size',
  'sun',
  'drift',
  'today',
  'melt',
  'count',
  'ridge',
  'skyTop',
  'skyLow',
  'inkFar',
  'inkNear',
  'sunColor',
  'mist',
  'tintA',
  'tintB',
] as const;

interface Engine {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  at: Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
}

let engine: Engine | null | undefined;

function boot(): Engine | null {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;

  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Scene shader:', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
  for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, COLUMNS, MAX_RIDGES);

  // A lost context is rebuilt on the next frame that needs one.
  canvas.addEventListener('webglcontextlost', () => {
    engine = undefined;
  });

  const at = Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])
  ) as Engine['at'];
  return { gl, canvas, at };
}

const texels = new Float32Array(COLUMNS * MAX_RIDGES);
const params = new Float32Array(MAX_RIDGES * 4);

/** Paints one frame. False when WebGL2 is missing; the CSS sky then stands alone. */
export function paint(
  target: HTMLCanvasElement,
  { ridges, today, sun, framed, drift }: SceneFrame,
  palette: ScenePalette
): boolean {
  if (engine === undefined) engine = boot();
  const context = target.getContext('2d', { alpha: false });
  if (!engine || !context) return false;
  const { gl, canvas, at } = engine;
  const { width, height } = target;

  // Only ever grows, so scenes of different sizes do not fight over it.
  if (canvas.width < width) canvas.width = width;
  if (canvas.height < height) canvas.height = height;
  gl.viewport(0, 0, width, height);

  const count = Math.min(ridges.length, MAX_RIDGES);
  for (let i = 0; i < count; i += 1) {
    const { heights, near, tint, ends } = ridges[i];
    texels.set(heights, i * COLUMNS);
    params.set([near, tint === 'a' ? 1 : tint === 'b' ? 2 : 0, ends ? 1 : 0, 0], i * 4);
  }
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COLUMNS, MAX_RIDGES, gl.RED, gl.FLOAT, texels);

  gl.uniform4fv(at.ridge, params);
  gl.uniform1i(at.count, count);
  gl.uniform1f(at.today, today);
  gl.uniform1f(at.melt, framed ? 0 : 1);
  gl.uniform2f(at.size, width, height);
  gl.uniform2fv(at.sun, sun);
  gl.uniform2fv(at.drift, drift);
  gl.uniform3fv(at.skyTop, palette.skyTop);
  gl.uniform3fv(at.skyLow, palette.skyLow);
  gl.uniform3fv(at.inkFar, palette.inkFar);
  gl.uniform3fv(at.inkNear, palette.inkNear);
  gl.uniform3fv(at.sunColor, palette.sun);
  gl.uniform3fv(at.mist, palette.mist);
  gl.uniform3fv(at.tintA, palette.tintA);
  gl.uniform3fv(at.tintB, palette.tintB);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  context.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height);
  return true;
}

/** `220 6% 7%` as the 0–1 triple the shader wants. */
export function hslToRgb(token: string): Rgb {
  const [h, s, l] = token
    .trim()
    .split(/[\s/]+/)
    .map(parseFloat);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
}

/** Reads the scene's colours off the page, so both themes stay in index.css. */
export function readScenePalette(): ScenePalette {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => hslToRgb(style.getPropertyValue(name));
  return {
    skyTop: token('--sky-top'),
    skyLow: token('--sky-low'),
    inkFar: token('--ink-far'),
    inkNear: token('--ink-near'),
    sun: token('--sun'),
    mist: token('--background'),
    tintA: token('--line-a'),
    tintB: token('--line-b'),
  };
}
