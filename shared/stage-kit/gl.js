// Draws a layered painting: one background plate and any number of cut-out layers, each a
// small mesh so it can swing around its pivot and bend like cloth or a branch.
// Everything is in painting coordinates (0..1 across the plate, y down).

const PLATE_VERTEX = `attribute vec2 a; varying vec2 p; void main() { p = a; gl_Position = vec4(a.x * 2. - 1., 1. - a.y * 2., 0., 1.); }`
const PLATE_FRAGMENT = `precision highp float;
varying vec2 p;
uniform sampler2D art, lit;
uniform float time, aspect, hasLit, dim;
uniform vec4 water;      // x0 y0 x1 y1
uniform float waterAmp;
uniform vec4 rings[8];   // u v age power
uniform vec4 glow;       // u v radius strength
uniform vec3 glowColor;
uniform vec4 beam;       // u v angle half-width
uniform float beamOn;
uniform vec4 lift;       // u v radius amount: brightens what is there instead of adding fog
uniform vec4 dye;        // rgb and how much of the orange in the picture it replaces
uniform vec4 dyeBox;     // x0 y0 x1 y1
void main() {
  vec2 q = p;
  float w = smoothstep(water.y, water.y + .05, p.y) * step(p.y, water.w) * smoothstep(water.x - .02, water.x + .02, p.x) * (1. - smoothstep(water.z - .02, water.z + .02, p.x));
  if (waterAmp > 0. && w > 0.) {
    float depth = (p.y - water.y) / max(.001, water.w - water.y);
    float rows = mix(210., 48., depth);
    q.x += w * waterAmp * (.35 + depth) * (sin(p.y * rows + time * 1.7) + .6 * sin(p.y * rows * .53 - time * 1.1 + p.x * 9.));
    q.y += w * waterAmp * .5 * sin(p.x * 26. + p.y * 60. + time * 1.3);
    for (int i = 0; i < 8; i++) {
      if (rings[i].w <= 0.) continue;
      vec2 d = (p - rings[i].xy) * vec2(aspect, 2.6);
      float r = length(d), front = rings[i].z * .22;
      float wave = sin((r - front) * 95.) * exp(-pow((r - front) * 15., 2.)) * exp(-rings[i].z * 1.5) * rings[i].w;
      q += w * d / max(r, .001) * wave * .011;
    }
  }
  vec3 c = texture2D(art, q).rgb * dim;
  if (dye.a > 0.) {
    float high = max(c.r, max(c.g, c.b)), low = min(c.r, min(c.g, c.b)), chroma = high - low;
    float hue = (c.g - c.b) / max(chroma, .001);
    float orange = step(c.b, c.g + .02) * step(c.g, c.r) * smoothstep(.34, .56, chroma / max(high, .001)) * (1. - smoothstep(.5, .68, hue)) * smoothstep(.03, .1, chroma);
    vec2 edge = smoothstep(dyeBox.xy - .03, dyeBox.xy, p) * (1. - smoothstep(dyeBox.zw, dyeBox.zw + .03, p));
    float light = dot(c, vec3(.5, .4, .1));
    vec3 cloth = mix(dye.rgb * light * 2.1, vec3(light), smoothstep(.55, 1., light) * .6);
    c = mix(c, cloth, orange * dye.a * edge.x * edge.y);
  }
  if (hasLit > .5) {
    vec2 d = (p - beam.xy) * vec2(aspect, 1.);
    float along = length(d), off = atan(d.y, d.x) - beam.z;
    off = abs(mod(off + 3.14159, 6.28318) - 3.14159);
    float cone = (1. - smoothstep(beam.w * .35, beam.w, off)) * smoothstep(0., .06, along) * beamOn;
    float lamp = exp(-along * along * 90.) * beamOn;
    c = mix(c, texture2D(lit, q).rgb * 1.12, clamp(cone * (1.12 - along * .35) + lamp, 0., 1.));
  }
  vec2 g = (p - glow.xy) * vec2(aspect, 1.);
  c += glowColor * glow.w * exp(-dot(g, g) / max(.0001, glow.z * glow.z));
  vec2 k = (p - lift.xy) * vec2(aspect, 1.);
  c *= 1. + lift.w * exp(-dot(k, k) / max(.0001, lift.z * lift.z));
  gl_FragColor = vec4(c, 1.);
}`

const LAYER_VERTEX = `attribute vec2 a; varying vec2 t;
uniform vec4 rect;       // x y w h
uniform vec2 pivot, move, zoom, bend;
uniform float turn, aspect, time;
uniform vec4 sway;       // amount, waves, speed, phase
uniform vec4 anchor;     // u v and the direction in which the layer gets looser
void main() {
  t = a;
  vec2 q = a;
  float loose = clamp(dot(a - anchor.xy, anchor.zw), 0., 1.6); loose *= loose;
  vec2 size = vec2(rect.z * aspect, rect.w);
  vec2 v = (q - pivot) * size * zoom;
  float s = sin(time * sway.z + sway.w + (a.x + a.y) * sway.y) + .4 * sin(time * sway.z * 1.7 + a.y * sway.y * 1.6);
  v += loose * (bend + vec2(sway.x * s, sway.x * .35 * cos(time * sway.z * .8 + a.x * sway.y)));
  float c = cos(turn), n = sin(turn);
  v = vec2(v.x * c - v.y * n, v.x * n + v.y * c);
  vec2 o = rect.xy + pivot * rect.zw + move + vec2(v.x / aspect, v.y);
  gl_Position = vec4(o.x * 2. - 1., 1. - o.y * 2., 0., 1.);
}`
const LAYER_FRAGMENT = `precision highp float;
varying vec2 t; uniform sampler2D art; uniform vec4 tint; uniform vec3 add;
void main() { vec4 c = texture2D(art, t); gl_FragColor = vec4(c.rgb * tint.rgb + add * c.a, c.a) * tint.a; }`

const GRID = 18

function program(gl, vertex, fragment) {
  const result = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source); gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    gl.attachShader(result, shader)
  }
  gl.bindAttribLocation(result, 0, 'a'); gl.linkProgram(result)
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(result))
  const at = {}
  return { use: () => gl.useProgram(result), at: name => (name in at ? at[name] : (at[name] = gl.getUniformLocation(result, name))) }
}

export function createPainter(canvas, images) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false })
  if (!gl) throw new Error('WebGL is not available')
  const plate = program(gl, PLATE_VERTEX, PLATE_FRAGMENT), sheet = program(gl, LAYER_VERTEX, LAYER_FRAGMENT)
  const points = [], faces = []
  for (let y = 0; y <= GRID; y++) for (let x = 0; x <= GRID; x++) points.push(x / GRID, y / GRID)
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const i = y * (GRID + 1) + x; faces.push(i, i + 1, i + GRID + 1, i + 1, i + GRID + 2, i + GRID + 1) }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const textures = {}
  const largest = gl.getParameter(gl.MAX_TEXTURE_SIZE)
  for (const [name, image] of Object.entries(images)) {
    let source = image
    if (Math.max(image.naturalWidth, image.naturalHeight) > largest) {
      const k = largest / Math.max(image.naturalWidth, image.naturalHeight)
      source = document.createElement('canvas'); source.width = image.naturalWidth * k; source.height = image.naturalHeight * k
      source.getContext('2d').drawImage(image, 0, 0, source.width, source.height)
    }
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
    textures[name] = texture
  }
  let aspect = 1.6
  const triangles = () => gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0)

  return {
    // Replace the plate with the current picture of a clip.
    film(video) {
      gl.bindTexture(gl.TEXTURE_2D, textures.plate)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
    },
    resize(width, height, limit) {
      const k = Math.min(1, limit / width)
      canvas.width = Math.max(1, Math.round(width * k)); canvas.height = Math.max(1, Math.round(height * k))
      aspect = width / height
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    plate(time, look) {
      gl.disable(gl.BLEND); plate.use()
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures.plate); gl.uniform1i(plate.at('art'), 0)
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, textures.lit ?? textures.plate); gl.uniform1i(plate.at('lit'), 1)
      gl.activeTexture(gl.TEXTURE0)
      gl.uniform1f(plate.at('time'), time); gl.uniform1f(plate.at('aspect'), aspect); gl.uniform1f(plate.at('hasLit'), textures.lit ? 1 : 0); gl.uniform1f(plate.at('dim'), look.dim)
      gl.uniform4fv(plate.at('water'), look.water); gl.uniform1f(plate.at('waterAmp'), look.waterAmp)
      gl.uniform4fv(plate.at('rings[0]'), look.rings)
      gl.uniform4fv(plate.at('glow'), look.glow); gl.uniform3fv(plate.at('glowColor'), look.glowColor)
      gl.uniform4fv(plate.at('beam'), look.beam); gl.uniform1f(plate.at('beamOn'), look.beamOn)
      gl.uniform4fv(plate.at('lift'), look.lift); gl.uniform4fv(plate.at('dye'), look.dye); gl.uniform4fv(plate.at('dyeBox'), look.dyeBox)
      triangles()
      gl.enable(gl.BLEND); sheet.use(); gl.uniform1f(sheet.at('time'), time); gl.uniform1f(sheet.at('aspect'), aspect); gl.uniform1i(sheet.at('art'), 0)
    },
    layer(name, l) {
      gl.bindTexture(gl.TEXTURE_2D, textures[name])
      gl.uniform4f(sheet.at('rect'), l.x, l.y, l.w, l.h); gl.uniform2fv(sheet.at('pivot'), l.pivot)
      gl.uniform2f(sheet.at('move'), l.dx + l.px, l.dy + l.py); gl.uniform2f(sheet.at('zoom'), l.sx, l.sy); gl.uniform2fv(sheet.at('bend'), l.bend)
      gl.uniform1f(sheet.at('turn'), l.turn); gl.uniform4fv(sheet.at('sway'), l.sway); gl.uniform4fv(sheet.at('anchor'), l.anchor)
      gl.uniform4f(sheet.at('tint'), l.tint[0], l.tint[1], l.tint[2], l.alpha); gl.uniform3fv(sheet.at('add'), l.add)
      triangles()
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
