import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { fromWalls, PLAN, yard } from './land.js'

// The enclosure: rubble walls tied with timber, mud battlements, corner towers, a gate on the town
// side, and the buildings the surveys describe. Positions follow photographs, not a measured plan.
function random(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }

class Bag {
  constructor(tile = 6) { this.p = []; this.n = []; this.t = []; this.c = []; this.tile = tile }
  quad(a, b, c, d, shade = 1, uv) {
    const n = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(d, a)).normalize(), k = 1 / this.tile
    const flat = Math.abs(n.y) > 0.7, side = Math.abs(n.x) > Math.abs(n.z)
    const at = v => (uv ? null : flat ? [v.x * k, v.z * k] : [(side ? v.z : v.x) * k, v.y * k])
    const list = [a, b, c, a, c, d], own = uv && [uv[0], uv[1], uv[2], uv[0], uv[2], uv[3]]
    list.forEach((v, i) => { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.t.push(...(own ? own[i] : at(v))); this.c.push(shade, shade, shade) })
  }
  box(x, y, z, w, h, d, turn = 0, shade = 1, taper = 0) {
    const m = new Matrix4().makeRotationY(turn).setPosition(x, y, z), v = (i, j, k) => new Vector3(i * (w / 2 - (j > 0 ? taper : 0)), j * h / 2, k * (d / 2 - (j > 0 ? taper : 0))).applyMatrix4(m)
    this.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), shade); this.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), shade)
    this.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), shade); this.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), shade)
    this.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), shade)
  }
  mesh(material) {
    const g = new BufferGeometry()
    for (const [name, data, size] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.t, 2], ['color', this.c, 3]]) g.setAttribute(name, new BufferAttribute(new Float32Array(data), size))
    const mesh = new Mesh(g, material); mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
}

export async function createFort(base, heightAt) {
  const loader = new TextureLoader(), rng = random(11)
  const [stoneMap, stoneBump] = await Promise.all(['stone', 'stone-bump'].map(name => loader.loadAsync(`${base}land/${name}.webp`)))
  for (const map of [stoneMap, stoneBump]) { map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = 8 } stoneMap.colorSpace = SRGBColorSpace
  const materials = {
    stone: new MeshStandardMaterial({ map: stoneMap, bumpMap: stoneBump, bumpScale: 2.2, roughness: 1, vertexColors: true, color: '#c8c6c0' }),
    mud: new MeshStandardMaterial({ bumpMap: stoneBump, bumpScale: 0.5, roughness: 1, vertexColors: true, color: '#b49b7b' }),
    timber: new MeshStandardMaterial({ roughness: 0.95, vertexColors: true, color: '#54443a' }),
    white: new MeshStandardMaterial({ roughness: 1, vertexColors: true, color: '#cfc7b8' }),
    dark: new MeshStandardMaterial({ roughness: 1, vertexColors: true, color: '#17120e' }),
    lamp: new MeshStandardMaterial({ roughness: 1, vertexColors: true, color: '#1d150e', emissive: new Color('#ff9a3c'), emissiveIntensity: 0 }),
  }
  const bags = Object.fromEntries(Object.keys(materials).map(name => [name, new Bag(name === 'stone' ? 5 : 7)])), { stone, mud, timber, white, dark, lamp } = bags, path = new Bag(5)
  const V = (x, y, z) => new Vector3(x, y, z), count = PLAN.length
  const wallTop = (x, z) => yard(x) + 6.6 + Math.sin(x * 0.11 + z * 0.07) * 0.5

  // Walls, one stretch at a time. The feet run down until they meet the rock.
  for (let i = 0; i < count; i++) {
    const [ax, az] = PLAN[i], [bx, bz] = PLAN[(i + 1) % count], length = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / length, dz = (bz - az) / length
    const ox = dz, oz = -dx, steps = Math.round(length / 5), thick = 2.6, turn = Math.atan2(-dz, dx)
    for (let s = 0; s < steps; s++) {
      const u0 = s / steps * length, u1 = (s + 1) / steps * length, p = u => [ax + dx * u, az + dz * u], [x0, z0] = p(u0), [x1, z1] = p(u1)
      const t0 = wallTop(x0, z0), t1 = wallTop(x1, z1), foot = (x, z) => Math.min(heightAt(x + ox * 2, z + oz * 2), heightAt(x + ox * 4, z + oz * 4), yard(x)) - 3, f0 = foot(x0, z0), f1 = foot(x1, z1), lean = 0.11
      const out = (x, z, y, top) => V(x + ox * (top - y) * lean, y, z + oz * (top - y) * lean), tone = 0.86 + rng() * 0.24, k = 1 / 5
      stone.quad(out(x1, z1, f1, t1), out(x0, z0, f0, t0), V(x0, t0, z0), V(x1, t1, z1), tone, [[-u1 * k, f1 * k], [-u0 * k, f0 * k], [-u0 * k, t0 * k], [-u1 * k, t1 * k]])
      const ix0 = x0 - ox * thick, iz0 = z0 - oz * thick, ix1 = x1 - ox * thick, iz1 = z1 - oz * thick
      stone.quad(V(ix0, yard(x0) - 2, iz0), V(ix1, yard(x1) - 2, iz1), V(ix1, t1, iz1), V(ix0, t0, iz0), tone * 0.95)
      mud.quad(V(x0, t0, z0), V(ix0, t0, iz0), V(ix1, t1, iz1), V(x1, t1, z1), 0.95)
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, mt = (t0 + t1) / 2, low = Math.max(f0, f1)
      // Timber laid through the stone every couple of metres.
      for (let y = mt - 1; y > low; y -= 1.9) timber.box(mx + ox * ((mt - y) * lean + 0.02), y, mz + oz * ((mt - y) * lean + 0.02), length / steps + 0.1, 0.24, 0.24, turn, 0.75 + rng() * 0.5)
      // Wide mud merlons with narrow slits between them; time has taken a few.
      for (let j = 0; j < 2; j++) if (rng() > 0.07) { const q = u0 + (j + 0.5) / 2 * (u1 - u0), [x, z] = p(q), tall = 1.5 + rng() * 0.35; mud.box(x - ox * 0.45, mt + tall / 2 - 0.1, z - oz * 0.45, (u1 - u0) / 2 - 0.42, tall, 0.85, turn, 0.92 + rng() * 0.18, 0.06) }
    }
  }
  // Eight-sided towers at the turns.
  for (const [i, radius, rise] of [[0, 6.5, 3.4], [3, 5, 2.2], [4, 6, 3], [6, 5, 2.4], [8, 5, 2.2], [9, 6, 3.2]]) {
    const [cx, cz] = PLAN[i], top = wallTop(cx, cz) + rise; let low = 1e9
    for (let k = 0; k < 8; k++) low = Math.min(low, heightAt(cx + Math.cos(k * 0.785) * radius * 1.5, cz + Math.sin(k * 0.785) * radius * 1.5))
    low = Math.min(low, yard(cx)) - 3
    const spot = (k, y, r) => V(cx + Math.cos((k + 0.5) * Math.PI / 4) * r, y, cz + Math.sin((k + 0.5) * Math.PI / 4) * r), foot = radius + (top - low) * 0.1
    for (let k = 0; k < 8; k++) {
      const tone = 0.88 + rng() * 0.2, w = radius * 0.765 / 5, h = (top - low) / 5
      stone.quad(spot(k + 1, low, foot), spot(k, low, foot), spot(k, top, radius), spot(k + 1, top, radius), tone, [[k * w + w, 0], [k * w, 0], [k * w, h], [k * w + w, h]].map(([a, b]) => [-a, b]))
      mud.quad(spot(k + 1, top, radius), spot(k, top, radius), V(cx, top, cz), V(cx, top, cz), 0.95)
      const a = (k + 1) * Math.PI / 4, r = radius * 0.86; if (rng() > 0.08) mud.box(cx + Math.cos(a) * r, top + 0.8, cz + Math.sin(a) * r, 0.8, 1.7, radius * 0.6, -a, 0.95 + rng() * 0.12, 0.05)
      for (let y = top - 1.2; y > low + 1; y -= 2.1) { const e = (radius + (top - y) * 0.1) * 0.924 + 0.03; timber.box(cx + Math.cos(a) * e, y, cz + Math.sin(a) * e, 0.24, 0.24, radius * 0.8 + (top - y) * 0.08, -a, 0.8 + rng() * 0.4) }
    }
  }
  // Gate tower on the south wall, where the path from town arrives.
  const gx = -48, gz = 112.5, gy = yard(gx), gate = Math.atan2(-6, -52) + Math.PI
  const place = (x, z) => [gx + Math.cos(gate) * x + Math.sin(gate) * z, gz - Math.sin(gate) * x + Math.cos(gate) * z]
  const part = (bag, x, y, z, w, h, d, shade = 1, taper = 0) => { const [a, b] = place(x, z); bag.box(a, y, b, w, h, d, gate, shade, taper) }
  const gateFoot = Math.min(heightAt(...place(0, 9)), heightAt(...place(-6, 6)), heightAt(...place(6, 6))) - 3, sill = Math.max(heightAt(...place(0, 7)), gy - 5)
  part(stone, 0, (gateFoot + gy + 9.4) / 2, 0.5, 13, gy + 9.4 - gateFoot, 10, 1.02, 0.6)
  for (let x = -5; x <= 5; x += 2.5) for (const z of [-3.6, 4.6]) part(mud, x, gy + 10.2, z, 2, 1.8, 0.8, 1, 0.05)
  part(dark, 0, sill + 1.9, 5.45, 3.4, 3.8, 0.3); part(timber, 0, sill + 4.1, 5.6, 5, 0.6, 0.7, 1.1)
  for (const x of [-2, 2]) part(timber, x, sill + 1.9, 5.6, 0.5, 4, 0.6, 1.1)
  for (let i = -2; i <= 2; i++) part(timber, i * 0.62, sill + 1.8, 5.58, 0.52, 3.6, 0.16, 0.7 + (i & 1) * 0.25)
  // A timber gallery over the door.
  part(timber, 0, gy + 5.5, 6.1, 8, 0.35, 2.4, 1); part(timber, 0, gy + 8.1, 6.1, 8.4, 0.3, 2.8, 0.9); part(lamp, 0, gy + 6.8, 5.5, 6.4, 1.5, 0.3)
  for (let i = -4; i <= 4; i++) part(timber, i * 0.95, gy + 6.8, 7.1, 0.2, 2.4, 0.2, 1.1); part(timber, 0, gy + 6.6, 7.1, 7.8, 0.16, 0.16, 1.1)
  // Steps down the rock.
  for (let i = 0, x = 0, z = 4.5; i < 104; i++) { const [a, b] = place(x, z), y = heightAt(a, b); path.box(a, Math.min(y, sill - 0.3) - 1, b, 3.2, 2.6, 0.9, gate + Math.sin(i * 0.16) * 0.3, 0.95 + rng() * 0.2); z += 0.55; x += Math.sin(i * 0.09) * 0.55 }

  // Inside: barracks on the river wall, the living quarters, the mosque, the pond.
  const house = (x, z, w, d, h, turn, front = 1, storeys = 1, skin = mud) => {
    const y = yard(x), c = Math.cos(turn), n = Math.sin(turn), at = (a, b) => [x + c * a + n * b, z - n * a + c * b]
    skin.box(x, y + h / 2 - 1, z, w, h + 2, d, turn, 1, 0.12); mud.box(x, y + h + 0.12, z, w + 0.9, 0.42, d + 0.9, turn, 0.86); timber.box(x, y + h - 0.18, z, w + 0.7, 0.2, d + 0.7, turn)
    for (let s = 0; s < storeys; s++) for (let a = -w / 2 + 2; a < w / 2 - 1; a += 3.1) { const [px, pz] = at(a, front * (d / 2 - 0.02)); (rng() > 0.45 ? lamp : dark).box(px, y + 1.5 + s * h / storeys, pz, 1.1, s ? 1.3 : 2.1, 0.3, turn); const [qx, qz] = at(a, front * (d / 2 + 0.12)); timber.box(qx, y + 2.7 + s * h / storeys - (s ? 0.4 : 0), qz, 1.6, 0.22, 0.25, turn) }
    return at
  }
  const long = Math.atan2(-(43 - 46), -62 + 118)
  let at = house(-90, 51.6, 46, 6.4, 4.1, long); for (let a = -21; a <= 21; a += 3.5) { const [x, z] = at(a, 5.4); timber.box(x, yard(x) + 1.8, z, 0.28, 3.8, 0.28, long) } { const [x, z] = at(0, 4.4); mud.box(x, yard(x) + 3.9, z, 46, 0.3, 3.2, long, 0.86) }
  house(-37, 52.4, 34, 5.6, 3.9, Math.atan2(-7, 50)); house(-138, 78, 15, 19, 8.2, 0.14, 1, 2); house(-117, 96, 17, 9, 5, -0.05); house(-11, 97, 22, 7, 3.8, 0.31, -1)
  const mx = 3, mz = 74, my = yard(mx); white.box(mx, my + 2.4, mz, 11, 6.8, 11, 0.2); for (const [w, y] of [[12.4, 6], [13.4, 6.5], [14.4, 7]]) timber.box(mx, my + y, mz, w, 0.42, w, 0.2, 0.9 + y * 0.03)
  for (const [w, h, y] of [[9.4, 1.1, 7.7], [6, 1.3, 8.9], [3, 2, 10.5]]) timber.box(mx, my + y, mz, w, h, w, 0.2, 0.85, h * 0.6); timber.box(mx, my + 12.6, mz, 0.2, 2.6, 0.2, 0, 1.4)
  for (let i = -1; i <= 1; i++) lamp.box(mx - 5.45 * Math.cos(0.2) + i * 3 * Math.sin(0.2), my + 2.2, mz + 5.45 * Math.sin(0.2) + i * 3 * Math.cos(0.2), 0.3, 2.4, 1.5, 0.2)
  for (let i = 0; i < 11; i++) { const x = -110 + rng() * 96, z = 62 + rng() * 34; if (fromWalls(x, z) > -14) continue; stone.box(x, yard(x) + 0.3, z, 5 + rng() * 9, 1.1 + rng() * 0.8, 0.8, Math.round(rng() * 2) * Math.PI / 2 + long, 0.9 + rng() * 0.2) }
  // The old lookout, higher on the ridge.
  const wx = -372, wz = -92, wy = heightAt(wx, wz); stone.box(wx, wy + 2.5, wz, 9, 13, 9, 0.5, 1, 0.7); for (const [a, b] of [[-3, -3], [3, -3], [3, 3]]) mud.box(wx + a, wy + 9.6, wz + b, 2.4, 1.6, 2.4, 0.5)

  const group = new Group(); for (const [name, bag] of Object.entries(bags)) group.add(bag.mesh(materials[name]))
  const steps = path.mesh(materials.stone); steps.castShadow = false; group.add(steps)
  // The white letters bolted to the real wall.
  await document.fonts.load("800 120px 'Archivo'").catch(() => {})
  const board = document.createElement('canvas'); board.width = 2048; board.height = 220
  const c = board.getContext('2d'); c.fillStyle = '#fff'; c.font = "800 190px 'Archivo', Arial, sans-serif"; c.textBaseline = 'middle'
  const letters = 'KHARPHOCHO', gap = 2048 / letters.length; [...letters].forEach((l, i) => c.fillText(l, gap * (i + 0.5) - c.measureText(l).width / 2, 118))
  const map = new CanvasTexture(board); map.colorSpace = SRGBColorSpace; map.anisotropy = 8
  const sign = new Mesh(new PlaneGeometry(43, 4.6), new MeshStandardMaterial({ map, alphaTest: 0.4, roughness: 0.6, color: '#f4f4f2' }))
  const [ex, ez] = PLAN[8], [sx, sz] = PLAN[7], sl = Math.hypot(sx - ex, sz - ez), ux = (sx - ex) / sl, uz = (sz - ez) / sl, at0 = 0.56, cx = ex + (sx - ex) * at0, cz = ez + (sz - ez) * at0
  sign.position.set(cx - uz * 0.75, wallTop(cx, cz) - 3.1, cz + ux * 0.75); sign.rotation.set(0, Math.atan2(-uz, ux), 0); sign.castShadow = true
  group.add(sign)
  return { group, setNight: night => { materials.lamp.emissiveIntensity = night * 2.2 } }
}
