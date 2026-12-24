import { BoxGeometry, ConeGeometry, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, Vector3 } from 'three'
import { light, lightGLSL } from './light.js'

// Skardu below the rock: poplars, apricot orchards and flat roofs, placed where the satellite
// picture shows trees and buildings. Individual plants and houses are stand-ins.
function random(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }

function material(land, kind) {
  return new ShaderMaterial({
    uniforms: { ...light, baked: { value: land.maps.light }, half_: { value: land.half } }, defines: { [kind]: '' },
    vertexShader: /* glsl */`
      attribute vec4 tone; varying vec3 world, n, place, own; varying vec4 mark; varying vec3 lm;
      uniform sampler2D baked; uniform float half_, time;
      void main() {
        vec4 p = instanceMatrix * vec4(position, 1.); vec3 root = instanceMatrix[3].xyz;
        #ifndef HOUSE
        float loose = max(0., p.y - root.y); p.x += sin(time * 1.3 + root.x * .05 + root.z * .03) * loose * loose * .0016;
        #endif
        world = p.xyz; own = position; mark = tone; place = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        n = normalize(mat3(instanceMatrix) * (normal / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz))));
        lm = texture2D(baked, (root.xz + half_) / (2. * half_)).rgb;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 world, n, place, own; varying vec4 mark; varying vec3 lm;
      ${lightGLSL}
      void main() {
        vec3 albedo = mark.rgb, normal = normalize(n), b = vec3(clamp(lm.r * 1.6, 0., 1.), clamp(lm.g * 1.6, 0., 1.), .92);
        // The baked light knows about the hills; the shape decides which side of the thing is lit.
        float facing = max(0., dot(normal, sun)); b.rg *= .18 + facing * 1.15;
        vec3 glow = vec3(0.);
        #ifdef HOUSE
        if (abs(normal.y) < .5) {
          float along = abs(normal.x) > abs(dot(normal, vec3(0., 0., 1.))) ? place.z : place.x; along = abs(own.x) > .49 ? place.z : place.x;
          vec2 cell = vec2(along / 3.1, place.y / 3.); vec2 f = fract(cell), id = floor(cell);
          float pane = step(.32, f.x) * step(f.x, .66) * step(.35, f.y) * step(f.y, .74);
          albedo = mix(albedo, vec3(.05, .06, .07), pane * .85);
          glow = pane * step(.52, hash(id + mark.w * 91.)) * vec3(1.6, .82, .3) * night;
        } else albedo *= .86 + .14 * soft(world.xz * .8);
        #else
        albedo *= .62 + .5 * clamp(own.y + .5, 0., 1.); albedo *= .84 + .32 * soft(world.xy * 1.1 + world.z);
        #endif
        vec3 c = shade(albedo, normal, b) + glow;
        gl_FragColor = vec4(air(c, world, cameraPosition), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

export function createValley(land, high) {
  const rng = random(41), poplars = [], orchards = [], houses = [], want = high ? [7600, 7200, 3000] : [1500, 1100, 900]
  const reach = high ? 2550 : 1900
  for (let i = 0; i < 260000 && (poplars.length < want[0] || orchards.length < want[1] || houses.length < want[2]); i++) {
    // Closer to the fort is denser, because that is where you look.
    const r = Math.pow(rng(), 0.72) * reach, a = rng() * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r
    const [water, town, green] = land.maskAt(x, z)
    if (water > 0.12) continue
    const y = land.heightAt(x, z); if (y > 90) continue
    const slope = Math.abs(land.heightAt(x + 6, z) - land.heightAt(x - 6, z)) + Math.abs(land.heightAt(x, z + 6) - land.heightAt(x, z - 6)); if (slope > 5) continue
    const pick = rng()
    if (green > 0.4 && pick < 0.62) { if (poplars.length < want[0]) poplars.push([x, y, z]) }
    else if (green > 0.28 && pick < 0.95) { if (orchards.length < want[1]) orchards.push([x, y, z]) }
    else if ((x < 40 ? z > 170 || x < -260 : z > 560) && z > 40 && houses.length < want[2] && (town > 0.12 || (green > 0.05 && green < 0.4 && pick > 0.5))) houses.push([x, y, z])
  }
  const m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), s = new Vector3(), p = new Vector3()
  const plant = (geometry, list, kind, shape) => {
    const mesh = new InstancedMesh(geometry, material(land, kind), list.length), tone = new Float32Array(list.length * 4)
    list.forEach((at, i) => { const { scale, turn, lift, color } = shape(rng, at); p.set(at[0], at[1] + lift, at[2]); q.setFromAxisAngle(up, turn); s.set(...scale); mesh.setMatrixAt(i, m.compose(p, q, s)); tone.set([...color, rng()], i * 4) })
    geometry.setAttribute('tone', new InstancedBufferAttribute(tone, 4)); mesh.frustumCulled = false
    return mesh
  }
  const cone = new ConeGeometry(0.5, 1, 6, 3), points = cone.attributes.position
  for (let i = 0; i < points.count; i++) { const y = points.getY(i) + 0.5, bulge = Math.sin(Math.min(1, y * 1.05 + 0.12) * Math.PI) * 0.9 / Math.max(0.05, 1 - y + 0.001); if (y < 0.99) { points.setX(i, points.getX(i) * bulge); points.setZ(i, points.getZ(i) * bulge) } }
  cone.computeVertexNormals()
  // Apricot crowns: a lumpy ball rather than a smooth one.
  const crown = new IcosahedronGeometry(0.5, 1), bumps = crown.attributes.position
  for (let i = 0; i < bumps.count; i++) { const x = bumps.getX(i), y = bumps.getY(i), z = bumps.getZ(i), k = 0.86 + 0.3 * Math.abs(Math.sin(x * 9.1 + 1) * Math.cos(z * 8.3 + y * 7.7)); bumps.setXYZ(i, x * k, y * k, z * k) }
  crown.computeVertexNormals()
  return [
    plant(cone, poplars, 'TREE', r => { const h = 11 + r() * 13, k = r(); return { scale: [h * 0.2, h, h * 0.2], turn: r() * 6, lift: h * 0.48, color: [0.06 + k * 0.055, 0.1 + k * 0.065, 0.03 + k * 0.025] } }),
    plant(crown, orchards, 'TREE', r => { const w = 3.6 + r() * 4.4, k = r(); return { scale: [w, w * 0.82, w], turn: r() * 6, lift: w * 0.36, color: [0.075 + k * 0.06, 0.11 + k * 0.06, 0.035 + k * 0.025] } }),
    plant(new BoxGeometry(1, 1, 1), houses, 'HOUSE', r => { const h = r() < 0.62 ? 3.6 : 6.6, k = r(), c = r() < 0.72 ? [0.42 + k * 0.2, 0.35 + k * 0.17, 0.27 + k * 0.14] : [0.62 + k * 0.15, 0.6 + k * 0.14, 0.56 + k * 0.13]; return { scale: [7 + r() * 9, h, 7 + r() * 8], turn: 0.12 + Math.round(r() * 2) * Math.PI / 2 + (r() - 0.5) * 0.2, lift: h * 0.42, color: c } }),
  ]
}
