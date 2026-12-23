import { BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RedFormat, RepeatWrapping, ShaderMaterial, SRGBColorSpace, Texture, UniformsLib, UniformsUtils } from 'three'
import { light, lightGLSL } from './light.js'
import size from './land.json'

// Real ground. Heights come from the Copernicus elevation model and colour from a Sentinel-2
// picture, in three rings: the ranges, the valley, and the rock under the fort.
export const BASE = 2188
export const CLOSE = 330
// The walls of the enclosure, in metres east and south of the fort, clockwise from the north-west.
export const PLAN = [[-158, 60], [-118, 46], [-62, 43], [-12, 50], [24, 70], [15, 93], [-22, 107], [-74, 113], [-124, 109], [-152, 92]]

async function picture(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load ' + url)
  return createImageBitmap(await response.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
}
function pixels(image) {
  const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height
  const context = canvas.getContext('2d', { willReadFrequently: true }); context.drawImage(image, 0, 0)
  return context.getImageData(0, 0, image.width, image.height).data
}
function texture(image, { color = false, repeat = false, smooth = 8 } = {}) {
  const result = new Texture(image); result.flipY = false
  if (color) result.colorSpace = SRGBColorSpace
  result.wrapS = result.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping
  result.minFilter = LinearMipmapLinearFilter; result.magFilter = LinearFilter; result.anisotropy = smooth; result.needsUpdate = true
  return result
}
function field(image, { half, min, max }) {
  const data = pixels(image), n = image.width, values = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) values[i] = min + (data[i * 4] * 256 + data[i * 4 + 1]) / 65535 * (max - min) - BASE
  const at = (x, z) => {
    const u = Math.min(n - 1.001, Math.max(0, (x + half) / (2 * half) * (n - 1))), v = Math.min(n - 1.001, Math.max(0, (z + half) / (2 * half) * (n - 1)))
    const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * n + i
    return (values[k] * (1 - f) + values[k + 1] * f) * (1 - g) + (values[k + n] * (1 - f) + values[k + n + 1] * f) * g
  }
  return { n, half, at }
}
// The same few lattice points are asked for millions of times, so each is worked out once.
const lattice = new Float64Array(1024 * 1024).fill(-1)
const hash = (x, y) => {
  const k = (y & 1023) << 10 | (x & 1023), known = lattice[k]
  if (known >= 0) return known
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return (lattice[k] = s - Math.floor(s))
}
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b }
const ridged = (x, y) => { let sum = 0, gain = 0.5; for (let o = 0; o < 5; o++) { sum += gain * (1 - Math.abs(noise(x, y) * 2 - 1)); [x, y] = [x * 1.7 - y * 1.1 + 5.3, x * 1.1 + y * 1.7 + 9.1]; gain *= 0.52 } return sum }
const smooth = (from, to, x) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t) }

// Signed distance to the walls: negative inside.
export function fromWalls(x, z) {
  let best = 1e9, inside = false
  for (let i = 0, j = PLAN.length - 1; i < PLAN.length; j = i++) {
    const [ax, az] = PLAN[j], [bx, bz] = PLAN[i], ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)))
    best = Math.min(best, Math.hypot(x - ax - ex * t, z - az - ez * t))
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside
  }
  return inside ? -best : best
}
export const yard = x => 2366 - BASE - x * 0.045

const VERTEX = /* glsl */`
#include <common>
varying vec3 world, normal3; varying vec2 at; uniform float half_;
#ifdef SHADOW
#include <shadowmap_pars_vertex>
#endif
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.);
  world = worldPosition.xyz; normal3 = normal; at = (world.xz + half_) / (2. * half_);
  #ifdef SHADOW
  vec3 transformedNormal = normalMatrix * normal;
  #include <shadowmap_vertex>
  #endif
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}`
const FRAGMENT = /* glsl */`
#include <common>
#include <packing>
varying vec3 world, normal3; varying vec2 at;
uniform sampler2D colour, baked, mask, rock; uniform float detail, hole, isFar;
${lightGLSL}
#ifdef SHADOW
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#endif
void main() {
  if (max(abs(world.x), abs(world.z)) < hole) discard;
  vec3 albedo = texture2D(colour, at).rgb, lm = texture2D(baked, at).rgb, m = texture2D(mask, at).rgb, n = normalize(normal3);
  float near = 1. - smoothstep(60., 1500., distance(world, cameraPosition));
  float steep = smoothstep(.1, .42, 1. - n.y);
  float relief = 1.;
  if (detail > 0. && near > 0.) {
    // Rock and gravel finer than any satellite can see, laid on from three sides.
    vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z; vec3 p = world * .055;
    float big = texture2D(rock, p.zy, 2.).r * w.x + texture2D(rock, p.xz, 2.).r * w.y + texture2D(rock, p.xy, 2.).r * w.z;
    p = world * .31; float fine = texture2D(rock, p.zy).r * w.x + texture2D(rock, p.xz).r * w.y + texture2D(rock, p.xy).r * w.z;
    float grain = mix(.35, 1.1, steep) * near * (1. - m.r);
    relief = 1. + ((big - .5) * .7 + (fine - .5) * .42) * grain;
    float h = big * 1.7 * grain; vec3 dx = dFdx(world), dy = dFdy(world); vec3 r1 = cross(dy, n), r2 = cross(n, dx);
    float det = dot(dx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); g *= min(1., abs(det) / max(1e-6, length(g))); n = normalize(abs(det) * n - g * .7);
    lm.rg *= clamp(1. + (dot(n, sun) - dot(normalize(normal3), sun)) * 1.3, .15, 1.9);
  }
  albedo = pow(albedo, vec3(.86)); float lum = dot(albedo, vec3(.3, .55, .15));
  // Bare rock here is grey-brown, and the soil under the orchards is never black.
  albedo = mix(albedo, vec3(lum) * vec3(1.1, .985, .9), steep * .8 * (1. - isFar * .5));
  albedo = mix(albedo, vec3(.15, .145, .085), (1. - smoothstep(.03, .15, lum)) * (1. - m.r) * (1. - isFar * .6)) * relief;
  #ifdef SHADOW
  float unshaded = getShadowMask(); lm.rg *= unshaded;
  vec3 c = shade(albedo, n, lm);
  c -= albedo * sunColor * bake.z * max(0., dot(n, sun)) * smoothstep(.2, .75, lm.b) * (1. - unshaded);
  #else
  vec3 c = shade(albedo, n, lm);
  #endif
  if (m.r > .02) {
    vec3 eye = normalize(cameraPosition - world); vec2 q = world.xz;
    vec2 flow = q * .045 + vec2(time * .12, time * .2);
    float a = soft(flow) + .5 * soft(flow * 2.7 - time * .3), b = soft(flow.yx * 1.1 + 7.) + .5 * soft(flow.yx * 3.1 + time * .25);
    float calm = 1. / (1. + distance(world, cameraPosition) * .0016);
    vec3 wn = normalize(vec3((a - .75) * .34 * calm, 1., (b - .75) * .34 * calm));
    vec3 bounceRay = reflect(-eye, wn); float up = clamp(bounceRay.y, 0., 1.);
    vec3 mirror = mix(haze, zenith, pow(up, .45)); mirror = mix(mirror, hazeSun, pow(max(0., dot(bounceRay, sun)), 10.) * .8);
    float fresnel = .04 + .75 * pow(1. - max(0., dot(eye, wn)), 4.);
    vec3 water = mix(albedo * (sky * .75 + sunColor * .28 * (lm.r * bake.x + lm.g * bake.y + bake.z)), mirror, fresnel);
    water += sunColor * pow(max(0., dot(bounceRay, sun)), 260.) * 1.5 * calm;
    c = mix(c, water, smoothstep(.25, .75, m.r));
  }
  gl_FragColor = vec4(air(c, world, cameraPosition), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function material(maps, { half, hole = 0, detail = 1, isFar = 0, shadow = false }) {
  const own = { colour: { value: maps.colour }, baked: { value: maps.light }, mask: { value: maps.mask }, rock: { value: maps.rock }, half_: { value: half }, hole: { value: hole }, detail: { value: detail }, isFar: { value: isFar } }
  return new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, defines: shadow ? { SHADOW: '' } : {}, lights: shadow, uniforms: { ...(shadow ? UniformsUtils.clone(UniformsLib.lights) : {}), ...own, ...light } })
}

// A square of ground with a skirt, so neighbouring rings never show a gap.
function ring(n, half, height, inner = 0) {
  const position = new Float32Array(n * n * 3), index = [], step = 2 * half / (n - 1)
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -half + i * step, z = -half + j * step, edge = i === 0 || j === 0 || i === n - 1 || j === n - 1
    position[k++] = x; position[k++] = height(x, z) - (edge ? half * 0.02 : 0); position[k++] = z
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const x = -half + i * step, z = -half + j * step
    if (inner && Math.max(Math.abs(x), Math.abs(x + step)) < inner && Math.max(Math.abs(z), Math.abs(z + step)) < inner) continue
    const a = j * n + i; index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
  }
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(position, 3)); geometry.setIndex(new BufferAttribute(new Uint32Array(index), 1)); geometry.computeVertexNormals()
  return geometry
}

export async function createLand(base, quality, progress) {
  const names = ['near-height', 'near-colour', 'near-light', 'near-mask', 'far-height', 'far-colour', 'far-light', 'far-mask']
  let done = 0
  const get = url => picture(url).then(image => { progress(++done / 9); return image })
  const [nearHeight, nearColour, nearLight, nearMask, farHeight, farColour, farLight, farMask, rock] = await Promise.all([...names.map(name => get(`${base}land/${quality}/${name}.webp`)), quality === 'high' ? get(`${base}land/rock.webp`) : null])
  const high = quality === 'high', near = field(nearHeight, size.near), far = field(farHeight, size.far)
  const plain = new DataTexture(new Uint8Array([128]), 1, 1, RedFormat); plain.needsUpdate = true
  const grain = rock ? texture(rock, { repeat: true }) : plain
  const maps = { colour: texture(nearColour, { color: true }), light: texture(nearLight), mask: texture(nearMask), rock: grain }
  const wide = { colour: texture(farColour, { color: true }), light: texture(farLight), mask: texture(farMask), rock: plain }

  // Under the walls the rock is broken up further, and the yard is levelled the way builders would.
  const crag = (x, z) => {
    let y = near.at(x, z)
    const slope = Math.hypot(near.at(x + 9, z) - near.at(x - 9, z), near.at(x, z + 9) - near.at(x, z - 9)) / 18
    const rough = smooth(0.12, 0.5, slope) * smooth(CLOSE, CLOSE - 50, Math.max(Math.abs(x), Math.abs(z)))
    const d = fromWalls(x, z), built = 1 - smooth(1, 26, d)
    if (rough) y += rough * (1 - built * 0.85) * ((ridged(x * 0.021, z * 0.021) - 0.62) * 34 + (ridged(x * 0.085 + 4, z * 0.085) - 0.62) * 9)
    return !built ? y : y * (1 - built) + (yard(x) + (ridged(x * 0.05, z * 0.05) - 0.6) * 2.4) * built
  }
  const n = high ? 385 : 193, extent = CLOSE + 4, step = 2 * extent / (n - 1), rows = new Float32Array(n * n)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) rows[j * n + i] = crag(-extent + i * step, -extent + j * step)
  const close = (x, z) => { const u = Math.min(n - 1.001, Math.max(0, (x + extent) / step)), v = Math.min(n - 1.001, Math.max(0, (z + extent) / step)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * n + i; return (rows[k] * (1 - f) + rows[k + 1] * f) * (1 - g) + (rows[k + n] * (1 - f) + rows[k + n + 1] * f) * g }

  const meshes = [
    new Mesh(ring(high ? 449 : 257, size.far.half, (x, z) => far.at(x, z) - (Math.max(Math.abs(x), Math.abs(z)) < size.near.half + 60 ? 12 : 0), size.near.half - 120), material(wide, { half: size.far.half, hole: size.near.half - 40, detail: 0, isFar: 1 })),
    new Mesh(ring(high ? 385 : 257, size.near.half, near.at, CLOSE - 24), material(maps, { half: size.near.half, hole: CLOSE, detail: rock ? 1 : 0 })),
    new Mesh(ring(n, extent, close), material(maps, { half: size.near.half, detail: rock ? 1 : 0, shadow: true })),
  ]
  meshes[2].receiveShadow = true
  const heightAt = (x, z) => { const r = Math.max(Math.abs(x), Math.abs(z)); return r < CLOSE ? close(x, z) : r < size.near.half ? near.at(x, z) : far.at(x, z) }
  const mask = pixels(nearMask), w = nearMask.width, baked = pixels(nearLight), lw = nearLight.width
  const look = (data, width, x, z) => { const i = Math.min(width - 1, Math.max(0, ((x + size.near.half) / (2 * size.near.half) * width) | 0)), j = Math.min(width - 1, Math.max(0, ((z + size.near.half) / (2 * size.near.half) * width) | 0)), k = (j * width + i) * 4; return [data[k] / 255, data[k + 1] / 255, data[k + 2] / 255] }
  return { meshes, heightAt, maps, half: size.near.half, maskAt: (x, z) => look(mask, w, x, z), lightAt: (x, z) => look(baked, lw, x, z), triangles: meshes.reduce((sum, mesh) => sum + mesh.geometry.index.count / 3, 0) }
}
