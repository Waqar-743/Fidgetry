import { ACESFilmicToneMapping, CatmullRomCurve3, DirectionalLight, FogExp2, HemisphereLight, PCFSoftShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createFort } from './fort.js'
import { FreeExplore } from './free-explore.js'
import { createLand } from './land.js'
import { light, setHour } from './light.js'
import { createSky } from './sky.js'
import { createValley } from './valley.js'

const $ = id => document.getElementById(id), root = document.documentElement
const embedded = window.self !== window.top || new URLSearchParams(location.search).has('preview')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const quality = new URLSearchParams(location.search).get('quality') ?? (embedded || navigator.connection?.saveData || navigator.deviceMemory < 3 ? 'low' : 'high')
const state = { ready: false, quality, navigation: 'orbit', view: 'fort', hour: 7.1, touring: false, frame: 0 }
window.kharpocho = { state }

const views = {
  fort: { at: [212, 256, 302], to: [-70, 180, 62], hour: 7.1 },
  gate: { at: [-22, 194, 196], to: [-74, 184, 108], hour: 11 },
  river: { at: [430, 40, -330], to: [-40, 168, 60], hour: 8.4 },
  ridge: { at: [-318, 398, -96], to: [22, 130, 130], hour: 16.2 },
}
const flight = [[2300, 520, 1500], [1100, 330, 1050], [420, 236, 520], [90, 222, 262], [-150, 214, 236], [-420, 262, 210], [-640, 420, -60], [-420, 540, -420], [40, 300, -430], [420, 150, -160], [560, 190, 260], [212, 256, 302]]
const says = [[0, 'Skardu, 2,200 metres up'], [0.17, 'The Indus comes round the rock'], [0.33, 'One gate, on the town side'], [0.5, 'The ridge above, where the lookouts sat'], [0.72, 'Cliff on the river side, no gate needed']]

const clockText = hour => { const minutes = Math.round(hour * 12) * 5; return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}` }
const mood = hour => (hour < 5.6 || hour > 19.2 ? 'Night' : hour < 8 ? 'Sunrise' : hour < 16 ? 'Day' : 'Sunset')
const ease = t => t * t * t * (t * (t * 6 - 15) + 10)

function fail(error) { console.error(error); root.dataset.ready = 'error'; $('loading').hidden = true; $('error').hidden = false }
$('retry').onclick = () => location.reload()

async function start() {
  const canvas = $('scene'), high = quality === 'high'
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false })
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false
  const scene = new Scene(), camera = new PerspectiveCamera(38, 1, 2, 60000); scene.fog = new FogExp2(0xffffff, 0.00006)
  const progress = f => { $('load-bar').style.transform = `scaleX(${f})` }
  progress(0.04)
  const land = await createLand(import.meta.env.BASE_URL, quality, f => progress(0.04 + f * 0.7)); scene.add(...land.meshes)
  const fort = await createFort(import.meta.env.BASE_URL, land.heightAt); scene.add(fort.group); progress(0.86)
  await new Promise(resolve => setTimeout(resolve))
  scene.add(...createValley(land, high)); scene.add(createSky(high)); progress(0.95)

  const sun = new DirectionalLight(0xffffff, 1), fill = new HemisphereLight(0xffffff, 0xffffff, 1); scene.add(sun, sun.target, fill)
  sun.castShadow = true; sun.shadow.mapSize.setScalar(high ? 2048 : 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.35; sun.target.position.set(-66, 178, 78)
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 110, bottom: -110, near: 50, far: 1100 }); sun.shadow.camera.updateProjectionMatrix()
  // How much of the low sun reaches the walls, read from the same baked light as the ground.
  const reach = [0, 0]; for (const [x, z] of [[-140, 80], [-100, 80], [-60, 80], [-20, 80], [10, 80]]) { const l = land.lightAt(x, z); reach[0] += Math.min(1, l[0] / 0.2) / 5; reach[1] += Math.min(1, l[1] / 0.17) / 5 }
  let fortNight = 0, quiet = 0
  function applyHour(hour) {
    state.hour = hour; quiet = 0; const { morning, evening } = setHour(hour)
    sun.color.copy(light.sunColor.value); const peak = Math.max(sun.color.r, sun.color.g, sun.color.b, 0.0001); sun.color.multiplyScalar(1 / peak)
    sun.intensity = peak * Math.PI * (morning * Math.max(0.5, reach[0]) + evening * reach[1] + Math.max(0, 1 - morning - evening))
    sun.position.copy(sun.target.position).addScaledVector(light.sun.value, 520); if (light.sun.value.y < 0.03) sun.position.y = sun.target.position.y + 16
    fill.color.copy(light.sky.value); fill.groundColor.copy(light.bounce.value); fill.intensity = Math.PI * 1.05
    // After dark the moon takes over.
    if (light.night.value > 0.99) { sun.color.set('#8fb2ff'); sun.intensity = 1.5; sun.position.copy(sun.target.position).addScaledVector(light.moon.value, 520) }
    scene.fog.color.copy(light.haze.value); scene.fog.density = Math.sqrt(light.density.value) * 0.012
    fortNight = light.night.value; renderer.shadowMap.needsUpdate = true
    $('clock').textContent = clockText(hour); $('mood').textContent = mood(hour); $('hour').value = String(hour); $('hour').setAttribute('aria-valuetext', `${clockText(hour)}, ${mood(hour)}`)
    root.dataset.mood = mood(hour).toLowerCase()
  }

  const controls = new OrbitControls(camera, canvas); Object.assign(controls, { enableDamping: true, dampingFactor: 0.06, minDistance: 45, maxDistance: 3800, maxPolarAngle: Math.PI * 0.53, zoomSpeed: 0.7, rotateSpeed: 0.55, panSpeed: 0.6 })
  controls.touches.ONE = 0
  const free = new FreeExplore(camera, canvas, { onStart: () => touched() }); free.speed = 90
  let shift = { x: 0, y: 0 }, wide = { x: 0, y: 0 }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, upright = w < h
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = upright ? 52 : 38
    // Keep the fort clear of the words.
    wide = upright ? { x: 0, y: -0.13 } : { x: w > 760 ? -0.17 : -0.2, y: 0 }
    camera.updateProjectionMatrix(); quiet = 0
  }
  let ratio = Math.min(devicePixelRatio || 1, high ? 1.5 : 0.9), move = null, tour = null, hourMove = null, idle = 0, hovering = true
  const from = new Vector3(), aim = new Vector3(), look = new Vector3(), next = new Vector3()

  function touched() { idle = 0; if (tour) endTour(); move = null; hourMove = null; root.classList.add('explored') }
  function setView(name, seconds = 2.6) {
    if (state.navigation === 'flight') setNavigation('orbit')
    if (tour) endTour(false)
    const view = views[name]; state.view = name; idle = 0
    for (const button of document.querySelectorAll('[data-view]')) button.setAttribute('aria-pressed', String(button.dataset.view === name))
    root.classList.toggle('explored', name !== 'fort')
    if (calm.matches || !seconds) { camera.position.set(...view.at); controls.target.set(...view.to); applyHour(view.hour); shift = name === 'fort' ? { ...wide } : { x: 0, y: 0 }; return }
    const a = camera.position.clone(), b = new Vector3(...view.at), high0 = new Vector3().addVectors(a, b).multiplyScalar(0.5); high0.y = Math.max(a.y, b.y, land.heightAt(high0.x, high0.z) + 60) + a.distanceTo(b) * 0.12
    move = { t: 0, seconds, path: new CatmullRomCurve3([a, high0, b]), look: controls.target.clone(), to: new Vector3(...view.to) }
    hourMove = { t: 0, seconds, from: state.hour, to: view.hour }
  }
  function setNavigation(mode) {
    if (tour) endTour(false); move = null; state.navigation = mode; const flying = mode === 'flight'
    if (!flying && free.enabled) { camera.getWorldDirection(look); controls.target.copy(camera.position).addScaledVector(look, 160) }
    free.setEnabled(flying); controls.enabled = !flying; $('flight-mode').setAttribute('aria-pressed', String(flying)); $('flight-pad').hidden = !flying
    root.classList.toggle('flying', flying); if (flying) root.classList.add('explored'); canvas.focus({ preventScroll: true })
  }
  const curve = new CatmullRomCurve3(flight.map(p => new Vector3(...p)), false, 'centripetal')
  function startTour() {
    if (state.navigation === 'flight') setNavigation('orbit'); move = null; tour = { t: 0 }; state.touring = true; controls.enabled = false
    root.classList.add('touring', 'explored'); $('tour').textContent = 'Stop the flight'; hourMove = { t: 0, seconds: 40, from: 6.5, to: 9.5 }
  }
  function endTour(back = true) { tour = null; hourMove = null; state.touring = false; controls.enabled = true; root.classList.remove('touring'); $('tour').textContent = 'Fly the valley'; $('caption').textContent = ''; if (back) controls.target.copy(aim) }

  controls.addEventListener('start', touched)
  canvas.addEventListener('wheel', () => { idle = 0 }, { passive: true })
  $('hour').oninput = event => { hourMove = null; applyHour(Number(event.target.value)) }
  for (const button of document.querySelectorAll('[data-view]')) button.onclick = () => setView(button.dataset.view)
  $('tour').onclick = () => (tour ? endTour() : startTour()); $('flight-mode').onclick = () => setNavigation(state.navigation === 'flight' ? 'orbit' : 'flight')
  for (const button of document.querySelectorAll('[data-move]')) {
    button.onpointerdown = event => { event.preventDefault(); button.setPointerCapture(event.pointerId); free.keys.add(button.dataset.move) }
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => free.keys.delete(button.dataset.move)
  }
  $('about-open').onclick = () => { free.clearInput(); $('about-dialog').showModal() }
  $('about-close').onclick = () => $('about-dialog').close(); $('about-dialog').onclick = event => { if (event.target === $('about-dialog')) $('about-dialog').close() }

  let last = 0, slow = 0, id = 0
  function step(now) {
    id = requestAnimationFrame(step)
    const gap = last ? now - last : 16, dt = Math.min(0.05, gap / 1000); last = now
    // Drop resolution before dropping frames.
    slow = gap > 34 && gap < 400 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 40 && ratio > 0.62) { ratio = Math.max(0.6, ratio * 0.82); slow = 0; resize() }
    frame(dt)
  }
  function frame(dt) {
    state.frame++; if (!calm.matches) light.time.value += dt; idle += dt
    if (hourMove) { hourMove.t = Math.min(1, hourMove.t + dt / hourMove.seconds); applyHour(hourMove.from + (hourMove.to - hourMove.from) * hourMove.t); if (hourMove.t === 1) hourMove = null }
    const goal = state.view === 'fort' && !root.classList.contains('explored') ? wide : { x: 0, y: 0 }, k = 1 - Math.exp(-dt * 2.4)
    shift.x += (goal.x - shift.x) * k; shift.y += (goal.y - shift.y) * k
    camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, shift.x * canvas.clientWidth, shift.y * canvas.clientHeight, canvas.clientWidth, canvas.clientHeight)
    if (tour) {
      tour.t += dt / 44; if (tour.t >= 1) { camera.position.set(...views.fort.at); aim.set(...views.fort.to); endTour() } else {
        const t = tour.t; curve.getPointAt(t, camera.position); curve.getPointAt(Math.min(1, t + 0.05), next)
        look.set(-66, 178, 74); const mix = Math.min(1, Math.max(0, camera.position.distanceTo(look) < 900 ? 0.82 : 0.6)); next.lerp(look, mix); if (tour.t < 0.02) aim.copy(next); aim.lerp(next, 1 - Math.exp(-dt * 1.4)); camera.lookAt(aim)
        const line = says.findLast(([at]) => t >= at)[1]; if ($('caption').textContent !== line) $('caption').textContent = line
      }
    } else if (state.navigation === 'flight') {
      free.update(dt); const floor = land.heightAt(camera.position.x, camera.position.z) + 6; if (camera.position.y < floor) camera.position.y = floor
      camera.position.clampLength(0, 15000)
    } else {
      if (move) { move.t = Math.min(1, move.t + dt / move.seconds); const e = ease(move.t); move.path.getPoint(e, camera.position); controls.target.lerpVectors(move.look, move.to, e); if (move.t === 1) move = null }
      else if (!calm.matches && idle > 1) { from.subVectors(camera.position, controls.target).applyAxisAngle(camera.up, dt * 0.012 * Math.sin(light.time.value * 0.11)); camera.position.copy(controls.target).add(from) }
      if (controls.update()) quiet = 0
      const floor = land.heightAt(camera.position.x, camera.position.z) + 8; if (camera.position.y < floor) camera.position.y = floor
    }
    // With reduced motion nothing moves on its own, so a picture that has not changed is not drawn again.
    if (move || tour || state.navigation === 'flight' || Math.abs(shift.x - goal.x) > 0.001) quiet = 0
    if (calm.matches && quiet++ > 4) return
    fort.setNight(fortNight); renderer.render(scene, camera)
  }
  const run = () => { cancelAnimationFrame(id); last = 0; if (hovering && !document.hidden) id = requestAnimationFrame(step) }
  document.addEventListener('visibilitychange', run); new IntersectionObserver(([entry]) => { hovering = entry.isIntersecting; run() }).observe(canvas)
  new ResizeObserver(resize).observe(canvas); resize()
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fail(new Error('The graphics context was lost')) })

  setView('fort', 0); shift = { ...wide }
  // Build every shader side by side, off the main thread, so the page never freezes on the first picture.
  await renderer.compileAsync(scene, camera)
  frame(0.016)
  if (!calm.matches && !embedded) { camera.position.set(1500, 900, 1700); applyHour(5.7); setView('fort', 5.2) }
  state.triangles = renderer.info.render.triangles
  progress(1); state.ready = true; root.dataset.ready = 'true'; $('loading').hidden = true; run()
}
start().catch(fail)
