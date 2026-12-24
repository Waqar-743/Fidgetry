import { createLoop, createPointer, isPreview, prefersReducedMotion } from '../../../shared/hero-kit/kit.js'

// A black hole, ray traced. Each pixel's light is bent step by step around the mass, so the ring
// over the top is the far side of the disc seen through curved space, not a drawing of it.
const VERTEX = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'
const FRAGMENT = `precision highp float;
uniform vec2 size, offset; uniform float time, yaw, pitch, far, feed, heat; uniform sampler2D sky;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec3 stars(vec3 d) { vec2 uv = vec2(atan(d.z, d.x) / 6.28318 + .5, acos(clamp(d.y, -1., 1.)) / 3.14159); vec3 c = texture2D(sky, uv).rgb; return pow(c, vec3(1.15)) * 2.2; }
void main() {
  vec2 uv = (gl_FragCoord.xy - .5 * size) / min(size.y, size.x * 1.15) - offset;
  float cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  vec3 eye = vec3(far * cp * sy, far * sp, far * cp * cy), f = normalize(-eye), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f);
  vec3 d = normalize(f * 1.55 + uv.x * r + uv.y * u), p = eye;
  float h2 = dot(cross(p, d), cross(p, d)), nearest = 99.;
  vec3 light = vec3(0.); float clear = 1.; bool fell = false;
  for (int i = 0; i < 130; i++) {
    float rr = dot(p, p), ra = sqrt(rr);
    nearest = min(nearest, ra);
    if (ra < 1.) { fell = true; break; }
    if (ra > far + 4. && dot(p, d) > 0.) break;
    float dt = clamp(ra * .09, .045, 1.2);
    d += -1.5 * h2 * p / (rr * rr * ra) * dt;
    vec3 q = p + d * dt;
    if (p.y * q.y < 0.) {
      vec3 hit = mix(p, q, p.y / (p.y - q.y)); float e = length(hit.xz);
      if (e > 2.4 && e < 11.) {
        float turn = atan(hit.z, hit.x) + time * 2.6 / pow(e, 1.5);
        float bands = noise(vec2(e * 5.5, turn * 1.2)) * .55 + noise(vec2(e * 15., turn * 4. + 7.)) * .3 + noise(vec2(e * 2.1 - time * .16, turn * 2.)) * .35;
        float body = smoothstep(2.4, 3., e) * pow(max(0., 1. - (e - 2.4) / 8.6), 2.1) * (.35 + bands * 1.25);
        // The side turning towards us is brighter and bluer.
        float spin = dot(normalize(vec3(-hit.z, 0., hit.x)), -normalize(d));
        float boost = pow(max(.25, 1. + spin * .52), 2.6);
        float hot = pow(max(0., 1. - (e - 2.4) / 6.), 1.4);
        vec3 tone = mix(mix(vec3(.12, .28, .62), vec3(.55, .76, 1.), hot), vec3(1., .96, .88), hot * hot * .9);
        tone = mix(tone, mix(vec3(.75, .16, .04), vec3(1., .8, .5), hot), heat);
        float wave = feed * exp(-pow((e - (11. - feed * 8.)) * .9, 2.)) * 3.;
        light += clear * tone * body * boost * (1.9 + wave * 2.);
        clear *= 1. - clamp(body * .75, 0., .92);
      }
    }
    p = q;
  }
  if (!fell) light += clear * stars(d);
  light += vec3(.8, .9, 1.) * exp(-pow((nearest - 1.52) * 7., 2.)) * .22 * clear;
  light = light / (1. + light * .42);
  gl_FragColor = vec4(pow(light, vec3(.86)), 1.);
}`

export function createBlackHole(root, { stage, artbox, paint, fx }, config, emit) {
  const pointer = createPointer(root), c = fx.getContext('2d')
  const gl = paint.getContext('webgl', { antialias: false, alpha: false })
  const view = { yaw: 0.5, pitch: 0.09, far: 17, dyaw: 0, dpitch: 0 }, rows = []
  let ready = false, paused = prefersReducedMotion(), awake = 0, taps = 0, feed = 0, heat = 0, warm = 0, eaten = 0, held = null, offset = [0, 0], uniform = {}, ratio = 1, scale = 0.5, width = 1, height = 1
  artbox.style.cssText = 'inset:0'
  stage.style.inset = '0'

  function layout() {
    width = root.clientWidth; height = root.clientHeight; ratio = Math.min(2, devicePixelRatio || 1)
    offset = width / height > 1.05 ? [0.36, 0.02] : [0.06, -0.24]
    fx.width = width * ratio; fx.height = height * ratio
    const target = Math.round(Math.min(1000, width * ratio) * scale * (isPreview ? 0.7 : 1)) + 200
    paint.width = Math.min(target, width * ratio); paint.height = Math.max(1, Math.round(paint.width * height / width))
    if (ready) loop.redraw()
  }
  const centre = () => { const unit = Math.min(height, width * 1.15); return [width / 2 + offset[0] * unit, height / 2 - offset[1] * unit, unit] }
  function drop(x, y, text) { rows.push({ x, y, text, age: 0 }); if (rows.length > 40) rows.shift() }
  function update(dt) {
    pointer.update(dt)
    if (!held) { view.yaw += (0.05 + view.dyaw) * dt; view.pitch += view.dpitch * dt; view.dyaw *= Math.exp(-dt * 1.6); view.dpitch *= Math.exp(-dt * 2.4) }
    view.pitch = Math.max(-1.2, Math.min(1.2, view.pitch))
    feed = Math.max(0, feed - dt * 0.55); warm += (heat - warm) * Math.min(1, dt * 2)
    const [cx, cy, unit] = centre()
    for (const row of rows) {
      row.age += dt
      const dx = cx - row.x, dy = cy - row.y, r = Math.hypot(dx, dy)
      const pull = Math.min(3.2, 0.45 + unit * 0.2 / Math.max(20, r)) * (0.5 + row.age * 0.7)
      row.r = r / unit
      row.x += (dx * pull - dy * pull * 1.5) * dt; row.y += (dy * pull + dx * pull * 1.5 * 0.55) * dt
      if (r < unit * 0.075 || row.age > 9) { row.gone = true; eaten++; feed = 1; emit('eaten', eaten) }
    }
    for (let i = rows.length - 1; i >= 0; i--) if (rows[i].gone) rows.splice(i, 1)
  }
  function render(time, quality) {
    const wanted = quality > 0.75 ? 0.8 : quality > 0.5 ? 0.55 : 0.35
    if (Math.abs(wanted - scale) > 0.1) { scale = wanted; layout(); return }
    gl.viewport(0, 0, paint.width, paint.height)
    gl.uniform2f(uniform.size, paint.width, paint.height); gl.uniform2f(uniform.offset, ...offset)
    for (const [name, value] of Object.entries({ time, yaw: view.yaw + pointer.x * 0.06, pitch: view.pitch - pointer.y * 0.05, far: view.far, feed, heat: warm })) gl.uniform1f(uniform[name], value)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, width, height); c.textAlign = 'center'
    const [cx, cy] = centre()
    for (const row of rows) {
      const near = Math.min(1, row.r * 3.2), angle = Math.atan2(cy - row.y, cx - row.x)
      c.save(); c.translate(row.x, row.y); c.rotate(angle * (1 - near)); c.scale(1 + (1 - near) * 1.6, 0.25 + near * 0.75)
      c.globalAlpha = Math.min(1, row.age * 4) * (0.3 + near * 0.7); c.fillStyle = '#eaf3ff'; c.font = `600 ${8 + near * 10}px Manrope, sans-serif`; c.fillText(row.text, 0, 0); c.restore()
    }
    c.globalAlpha = 1
  }
  const loop = createLoop({ root, update, render })
  function wake(seconds = 3.5) { if (!paused || !ready) return; clearTimeout(awake); loop.setPaused(false); awake = setTimeout(() => { if (paused) loop.setPaused(true) }, seconds * 1000) }

  let words = 0
  const next = () => config.rows[words++ % config.rows.length]
  const free = event => !event.target.closest('a, button, input, .solid')
  const down = event => { if (!ready || !free(event)) return; const r = root.getBoundingClientRect(); held = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0, px: event.clientX - r.left, py: event.clientY - r.top }; taps++; wake() }
  const move = event => {
    if (held?.id !== event.pointerId) return
    const dx = event.clientX - held.x, dy = event.clientY - held.y
    held.x = event.clientX; held.y = event.clientY; held.moved += Math.abs(dx) + Math.abs(dy)
    view.yaw -= dx * 0.006; view.pitch += dy * 0.004; view.dyaw = -dx * 0.12; view.dpitch = dy * 0.08; wake()
  }
  const up = event => { if (held?.id !== event.pointerId) return; if (held.moved < 6) drop(held.px, held.py, next()); held = null }
  const wheel = event => { if (free(event)) { event.preventDefault(); view.far = Math.max(8, Math.min(26, view.far + event.deltaY * 0.008)); wake(1) } }
  root.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('resize', layout)
  root.addEventListener('wheel', wheel, { passive: false })

  let gone = false
  const image = new Image()
  image.onload = () => {
    if (gone) return
    try {
      const program = gl.createProgram()
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
        gl.attachShader(program, shader)
      }
      gl.linkProgram(program); gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const at = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
      uniform = Object.fromEntries(['size', 'offset', 'time', 'yaw', 'pitch', 'far', 'feed', 'heat'].map(name => [name, gl.getUniformLocation(program, name)]))
    } catch (error) { console.error(error); root.dataset.ready = 'error'; return }
    layout(); ready = true; root.dataset.ready = 'true'; loop.start(); loop.redraw()
  }
  image.onerror = () => { root.dataset.ready = 'error' }
  if (gl) image.src = config.base + 'art/starfield.webp'; else root.dataset.ready = 'error'

  return {
    act(kind) {
      if (!ready) return
      taps++; wake(5)
      if (kind === 'heat') { heat = heat ? 0 : 1; return }
      const [cx, cy, unit] = centre()
      for (let i = 0; i < 9; i++) setTimeout(() => { if (!gone) { const a = 2.2 + Math.random() * 2.2; drop(cx + Math.cos(a) * unit * 0.6, cy + Math.sin(a) * unit * 0.45, next()) } }, i * 110)
    },
    getState: () => ({ ready, living: true, paused, frame: loop.frame(), taps, eaten, yaw: view.yaw, quality: loop.quality, px: paint.width }),
    setPaused(value) { paused = value; clearTimeout(awake); loop.setPaused(value) },
    destroy() {
      gone = true; clearTimeout(awake); loop.destroy(); pointer.destroy(); gl?.getExtension('WEBGL_lose_context')?.loseContext()
      root.removeEventListener('pointerdown', down); root.removeEventListener('wheel', wheel); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', layout)
    },
  }
}
