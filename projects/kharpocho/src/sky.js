import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from 'three'
import { light, lightGLSL } from './light.js'

export function createSky(clouds) {
  const material = new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false, uniforms: { ...light }, defines: clouds ? { CLOUDS: '' } : {},
    vertexShader: 'varying vec3 ray; void main() { ray = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */`
      varying vec3 ray;
      ${lightGLSL}
      void main() {
        vec3 r = normalize(ray); float up = max(0., r.y), s = max(0., dot(r, sun));
        vec3 c = mix(haze, zenith, pow(up, .42)); c = mix(c, hazeSun, pow(s, 6.) * .75 * (1. - up));
        #ifdef CLOUDS
        // Thin high cloud, dragged out by the wind.
        if (r.y > .02) {
          vec2 p = r.xz / (r.y + .16) * 1.5 + time * .006; p.x *= .55;
          float n = 0., k = .5; vec2 q = p + soft(p * 1.3) * 1.2; for (int i = 0; i < 5; i++) { n += k * soft(q); q = q * 2.1 + 3.7; k *= .5; }
          float cloud = smoothstep(.47, .86, n) * smoothstep(.02, .22, r.y);
          vec3 lit = haze * .55 + sky * .35 + sunColor * (.13 + .3 * pow(s, 5.));
          c = mix(c, lit, cloud * .78 * (1. - night * .75));
        }
        #endif
        c += sunColor * (smoothstep(.99965, .99985, s) * 6. + pow(s, 400.) * .35 + pow(s, 40.) * .05);
        if (night > .01) {
          vec3 g = floor(r * 190.); float star = hash(g.xy + g.z * 17.3); vec3 f = fract(r * 190.) - .5;
          c += night * step(.9966, star) * smoothstep(.32, .0, length(f)) * (.5 + .5 * sin(time * 1.6 + star * 900.)) * smoothstep(.0, .3, r.y) * 1.1;
          float m = dot(r, moon); c += night * (smoothstep(.99985, .99992, m) * vec3(1., .96, .86) * 1.4 + pow(max(0., m), 700.) * .22 + pow(max(0., m), 30.) * .04);
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new Mesh(new SphereGeometry(10, 32, 20), material); mesh.frustumCulled = false; mesh.renderOrder = -1
  return mesh
}
