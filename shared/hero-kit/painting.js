// "Living painting": the artwork is drawn by a single WebGL quad. Its fragment shader moves
// only the parts of the picture that should move: grass and foliage sway in gusts, water
// ripples and answers the cursor, waterfalls stream, clouds/mist/smoke billow, a canopy
// can rock around its trunk, and a glow can breathe. The shader is written for each hero
// from its zone list, so a scene pays only for the motion it uses: no loops, no branching
// on zone type. One draw call per frame. Without WebGL the still <img> underneath shows.

const vertex = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = vec2(aPos.x * .5 + .5, .5 - aPos.y * .5); gl_Position = vec4(aPos, 0., 1.); }`

const f = value => (Number.isInteger(value) ? `${value}.` : String(value))
const v4 = values => `vec4(${values.map(f).join(', ')})`

// Each zone becomes one inline block. m is the soft rectangle mask, d its depth (0 at the
// top edge, 1 at the bottom) and t the zone's own clock.
const motion = {
  grass: amp => `
    float g = gust(uv) * uWind;
    float fl = sin(t * 5.3 + uv.x * 140. + uv.y * 60.) * .22 + sin(t * 3.1 + uv.x * 61. - uv.y * 23.) * .14;
    float w = m * mix(.35, 1., d) * ${f(amp)};
    off.x += w * (g + fl * (.35 + uWind)); off.y -= w * .18 * abs(g);
    float near = exp(-pd * pd / .006) * uPointer.z * m;
    off.x += sign(dp.x) * near * .011; off.y -= near * .004;`,
  water: amp => `
    off.x += m * ${f(amp)} * (sin(uv.y * 260. + t * 2.4 + sin(uv.x * 20. + t) * 2.) * .6 + sin(uv.y * 90. - t * 1.3) * .4);
    off.y += m * ${f(amp)} * .35 * sin(uv.x * 48. + t * 1.7);
    off += m * away * sin(pd * 150. - uTime * 7.) * exp(-pd * 13.) * uPointer.z * .005;
    float sparkle = pow(max(0., sin(uv.x * 310. + sin(uv.y * 47. + t) * 4. + t * 3.) * sin(uv.y * 180. + sin(uv.x * 29.) * 3. - t * 2.3)), 24.);
    float patch = smoothstep(.62, 1., sin(uv.x * 37. + uv.y * 11. + t * .7) * sin(uv.y * 23. - uv.x * 7. - t * .5) * .5 + .5);
    add += m * sparkle * patch * .7;`,
  fall: amp => `
    float lane = sin(uv.x * 170. + sin(uv.x * 41.) * 3.) * .5 + .5;
    add += m * pow(fract(uv.y * 6. - t * 1.7 + lane * 3.7), 5.) * (.35 + .65 * lane) * .5;
    off.x += m * ${f(amp)} * sin(uv.y * 90. - t * 12. + uv.x * 40.) * .4;`,
  billow: amp => `
    off.x += m * ${f(amp)} * (sin(uv.y * 24. + t * .55 + uv.x * 5.) + .6 * sin(uv.y * 51. - t * .9 + uv.x * 3.));
    off.y += m * ${f(amp)} * .6 * sin(uv.x * 19. - t * .42 + uv.y * 7.);
    off -= m * away * exp(-pd * pd / .012) * uPointer.z * .012;`,
  foliage: amp => `
    float g = gust(uv) * uWind;
    float fl = sin(t * 4.1 + uv.x * 90. + uv.y * 70.) * .5 + sin(t * 2.3 + uv.y * 45. + uv.x * 12.) * .5;
    off.x += m * ${f(amp)} * (g * .7 + fl * (.3 + uWind * .7));
    off.y += m * ${f(amp)} * .4 * sin(t * 3.7 + uv.x * 80.);
    off.x += sign(dp.x) * exp(-pd * pd / .008) * uPointer.z * m * .008;`,
  dapple: amp => `
    float a = sin(uv.x * 38. + t * .9 + sin(uv.y * 21. + t * .6) * 2.);
    float b = sin(uv.y * 33. - t * .7 + sin(uv.x * 17. - t * .5) * 2.);
    shade += m * ${f(amp)} * smoothstep(.2, .9, a * b);`,
}

function fragment(config) {
  const zones = config.zones.map(({ type, rect, amp, speed = 1, feather = 0.04 }) => `
  {
    vec4 r = ${v4(rect)};
    float m = mask(r, ${f(Math.max(0.005, feather))}, uv);
    if (m > 0.) {
      float d = clamp((uv.y - r.y) / ${f(Math.max(0.001, rect[3] - rect[1]))}, 0., 1.);
      float t = uTime * ${f(speed)};${motion[type](amp)}
    }
  }`).join('')
  const canopy = config.canopy[2] > 0 ? `
  {
    vec2 e = (uv - ${v4(config.canopy)}.xy) / ${v4(config.canopy)}.zw;
    float cm = 1. - smoothstep(.55, 1., length(e));
    float a = cm * ${f(config.pivot[2])} * (sin(uTime * 1.25) * .5 + gust(${v4(config.canopy)}.xy) * .8 * ${f(config.pivot[3])}) * (.3 + uWind);
    a += cm * exp(-pd * pd / .02) * uPointer.z * ${f(config.pivot[2] * 0.7)} * sign(dp.x);
    vec2 pivot = vec2(${f(config.pivot[0])}, ${f(config.pivot[1])});
    vec2 q = (uv - pivot) * vec2(uAspect, 1.);
    q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
    off += uv - (q / vec2(uAspect, 1.) + pivot);
  }` : ''
  const sheen = config.sheen[3] > 0 ? `
  float sm = smoothstep(${f(config.sheenRange[0])}, ${f(config.sheenRange[0] + 0.06)}, uv.y) * step(uv.y, ${f(config.sheenRange[1])});
  col = 1. - (1. - col) * (1. - vec3(${config.sheen.slice(0, 3).map(f).join(', ')}) * pow(max(0., sin(uv.x * 3.2 - uTime * 1.116 + uv.y * 1.5)), 6.) * sm * ${f(config.sheen[3])} * (.4 + uWind));` : ''
  const shadow = config.shadow[2] > 0 ? `
  float cloud = smoothstep(.62, .95, .5 + .5 * sin(uv.x * 2.4 - uTime * .045 + sin(uv.y * 3.1 + uTime * .02) * 1.4));
  col *= 1. - ${f(config.shadow[2])} * cloud * smoothstep(${f(config.shadow[0])}, ${f(config.shadow[0] + 0.08)}, uv.y) * step(uv.y, ${f(config.shadow[1])});` : ''
  const glow = config.glow[3] > 0 ? `
  vec2 dg = (uv - vec2(${f(config.glow[0])}, ${f(config.glow[1])})) * vec2(uAspect, 1.);
  float r2 = ${f(config.glow[2] * config.glow[2])};
  float glow = (exp(-dot(dg, dg) / r2) * (.82 + .18 * sin(uTime * 1.3)) + exp(-pd * pd / (r2 * .35)) * uPointer.z * .35) * uGlow;
  col = 1. - (1. - col) * (1. - vec3(${config.glowColor.map(f).join(', ')}) * glow);` : ''
  const vignette = config.vignette > 0 ? `
  vec2 v = uv - .5;
  col *= 1. - ${f(config.vignette * 1.6)} * dot(v, v);` : ''
  return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform float uTime, uWind, uAspect, uGlow;
uniform vec3 uPointer;
varying vec2 vUv;
float gust(vec2 p) {
  return .32 * sin(uTime * 1.7 + p.x * 9. + p.y * 13.) + .9 * pow(max(0., sin(p.x * 3.2 - uTime * 1.116 + p.y * 1.5)), 3.);
}
float mask(vec4 r, float f, vec2 uv) {
  vec2 a = smoothstep(r.xy, r.xy + f, uv);
  vec2 b = smoothstep(r.zw, r.zw - f, uv);
  return a.x * a.y * b.x * b.y;
}
void main() {
  vec2 uv = vUv, off = vec2(0.);
  float add = 0., shade = 0.;
  vec2 dp = (uv - uPointer.xy) * vec2(uAspect, 1.);
  float pd = length(dp);
  vec2 away = dp / max(pd, .0001);${zones}${canopy}
  vec3 col = texture2D(uTex, clamp(uv - off, vec2(.001), vec2(.999))).rgb;
  col = 1. - (1. - col) * (1. - vec3(add));
  col *= 1. - shade;${sheen}${shadow}${glow}${vignette}
  gl_FragColor = vec4(col, 1.);
}`
}

const defaults = {
  zones: [], sheen: [1, 0.95, 0.75, 0], sheenRange: [0, 1], shadow: [0, 1, 0],
  pivot: [0.5, 1, 0, 1], canopy: [0.5, 0.5, 0, 0], glow: [0.5, 0.5, 0.2, 0], glowColor: [1, 0.85, 0.5], vignette: 0,
}

// zones: [{ type: 'grass' | 'water' | 'fall' | 'billow' | 'foliage' | 'dapple', rect: [x0, y0, x1, y1], amp, speed = 1, feather = .04 }]
export function createPainting(canvas, image, options = {}) {
  const config = { ...defaults, ...options }
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'low-power' })
  if (!gl) return null
  const compile = (type, source) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source); gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    return shader
  }
  let program
  try {
    program = gl.createProgram()
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment(config)))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  } catch (error) {
    console.warn('Living painting unavailable; showing the still artwork.', error)
    return null
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'aPos')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  const loc = Object.fromEntries(['uTime', 'uWind', 'uAspect', 'uPointer', 'uGlow'].map(name => [name, gl.getUniformLocation(program, name)]))
  let lost = false, size = [1, 1, 1], scale = 1
  const onLost = event => { event.preventDefault(); lost = true; canvas.dataset.lost = 'true' }
  canvas.addEventListener('webglcontextlost', onLost)
  const apply = () => {
    // Never draw more pixels than the artwork has; shed more when the frame rate drops.
    const ratio = Math.min(size[2], image.naturalWidth / size[0]) * scale
    canvas.width = Math.max(1, Math.round(size[0] * ratio)); canvas.height = Math.max(1, Math.round(size[1] * ratio))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform1f(loc.uAspect, size[0] / size[1])
  }

  return {
    glow: config.glow[3],
    resize(width, height, ratio) { size = [width, height, ratio]; apply() },
    setScale(value) { if (Math.abs(value - scale) > 0.01) { scale = value; apply() } },
    render(time, wind, pointer) {
      if (lost) return
      gl.uniform1f(loc.uTime, time % 3600); gl.uniform1f(loc.uWind, wind)
      gl.uniform3f(loc.uPointer, pointer.u, pointer.v, pointer.amount)
      gl.uniform1f(loc.uGlow, this.glow)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteTexture(texture); gl.deleteBuffer(buffer); gl.deleteProgram(program)
    },
  }
}
