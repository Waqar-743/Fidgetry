import { Color, Vector2, Vector3 } from 'three'

// One set of light for the whole valley: the land, the trees, the town and the fort all read it.
export const light = {
  sun: { value: new Vector3(0, 1, 0) }, sunColor: { value: new Color() }, sky: { value: new Color() }, bounce: { value: new Color() },
  haze: { value: new Color() }, hazeSun: { value: new Color() }, density: { value: 0.00006 }, bake: { value: new Vector3(1, 0, 0) }, night: { value: 0 }, time: { value: 0 },
  zenith: { value: new Color() }, moon: { value: new Vector3(-0.5, 0.55, 0.65).normalize() }, wind: { value: new Vector2(1, 0.3) },
}

export const lightGLSL = /* glsl */`
uniform vec3 sun, sunColor, sky, bounce, haze, hazeSun, bake, moon, zenith;
uniform float density, night, time;
// baked: r morning sun, g evening sun, b open sky. High sun is worked out from the slope itself.
vec3 shade(vec3 albedo, vec3 n, vec3 baked) {
  float open = .25 + .75 * baked.b * baked.b;
  float direct = baked.r * 1.5 * bake.x + baked.g * 1.5 * bake.y + max(0., dot(n, sun)) * smoothstep(.2, .75, baked.b) * bake.z;
  vec3 fill = mix(bounce, sky, n.y * .5 + .5) * open;
  return albedo * (sunColor * direct + fill + night * vec3(.24, .33, .54) * max(0., dot(n, moon)) * open);
}
vec3 air(vec3 c, vec3 world, vec3 eye) {
  vec3 ray = world - eye; float d = length(ray); ray /= d;
  float low = exp(-max(0., (world.y + eye.y) * .5) / 1300.);
  float f = 1. - exp(-d * density * (.35 + .9 * low));
  float glow = pow(max(0., dot(ray, sun)), 6.);
  return mix(c, mix(haze, hazeSun, glow * .75), f);
}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
`

// hour, sun colour and strength, sky fill, bounce, zenith, haze, haze towards the sun, thickness of the air
const day = [
  [4.8, '#000000', 0, '#33456f', '#1c2438', '#0a1128', '#1a2746', '#1a2746', 0.000045],
  [5.9, '#ff7a3a', 0.5, '#5a6a94', '#2e2a33', '#26365f', '#8b7f92', '#f0a070', 0.00007],
  [6.8, '#ffb068', 3.1, '#7f97c0', '#584a40', '#3f669f', '#c3b8b0', '#ffd3a0', 0.00006],
  [8.5, '#ffd9a8', 3.5, '#8fb0dc', '#6d6050', '#3f78bd', '#c2cbd2', '#ffe9c8', 0.000042],
  [12, '#fff3e0', 3.4, '#9fc0ea', '#7d705c', '#3474c4', '#c0d2e2', '#e9f0f2', 0.000034],
  [15.5, '#ffe6bd', 3.4, '#93b2dc', '#746552', '#3b76bc', '#c6cdd2', '#ffe8c4', 0.00004],
  [17.6, '#ff9a4e', 3.0, '#7d86b4', '#54423c', '#40548f', '#cda999', '#ffc48a', 0.00006],
  [18.6, '#ff5e34', 0.9, '#5a5a8c', '#332a33', '#2b3264', '#8d6f86', '#f58a62', 0.00007],
  [19.6, '#000000', 0, '#3a4874', '#20253a', '#101a3a', '#26325a', '#38406a', 0.00005],
  [21, '#000000', 0, '#33456f', '#1c2438', '#0a1128', '#1a2746', '#1a2746', 0.000045],
]
const a = new Color(), b = new Color()
const ramp = (x, from, to) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t) }

export function setHour(hour) {
  let i = 0; while (i < day.length - 2 && hour > day[i + 1][0]) i++
  const p = day[i], q = day[i + 1], t = Math.min(1, Math.max(0, (hour - p[0]) / (q[0] - p[0])))
  const blend = (target, k) => target.copy(a.set(p[k]).lerp(b.set(q[k]), t))
  blend(light.sunColor.value, 1).multiplyScalar(p[2] + (q[2] - p[2]) * t)
  blend(light.sky.value, 3); blend(light.bounce.value, 4); blend(light.zenith.value, 5); blend(light.haze.value, 6); blend(light.hazeSun.value, 7)
  light.density.value = p[8] + (q[8] - p[8]) * t
  // The sun leaves the eastern ridges near seven and goes behind the western ones near half past five.
  const turn = (hour - 6.9) / 10.6, azimuth = (82 + turn * 180) * Math.PI / 180
  const height = (hour < 6.9 ? 13 - (6.9 - hour) * 12 : hour > 17.5 ? 11 - (hour - 17.5) * 12 : 12 + Math.sin(turn * Math.PI) * 58) * Math.PI / 180
  light.sun.value.set(Math.sin(azimuth) * Math.cos(height), Math.sin(height), -Math.cos(azimuth) * Math.cos(height))
  const morning = 1 - ramp(hour, 7.6, 10), evening = ramp(hour, 14.6, 17)
  light.bake.value.set(morning, evening, Math.max(0, 1 - morning - evening))
  light.night.value = 1 - ramp(hour, 5.2, 6.4) + ramp(hour, 18.1, 19.3)
  return { height, morning, evening }
}
