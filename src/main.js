import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildPerson } from './people.js'
import { buildRoom } from './room.js'
import { advancePlayback, cupSpots, sampleScene, scenes } from './simulation.js'
import './style.css'

const find = id => document.getElementById(id)
const viewport = find('viewport')
const stage = document.querySelector('.stage')
const iconPaths = {
  sofa: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 1 1 4 0v5H3zM5 17v2m14-2v2"/>',
  chat: '<path d="M21 11a7 7 0 0 1-7 7H9l-5 3 1.5-4.5A7 7 0 0 1 10 4h4a7 7 0 0 1 7 7Z"/><path d="M8 11h.01m4 0h.01m4 0h.01"/>',
  cup: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Zm13 1h2a2 2 0 1 1 0 4h-2M3 21h17M8 3v2m4-3v3"/>',
  walk: '<circle cx="13" cy="4.5" r="2"/><path d="m7 22 3-7-1-5m2 5 5 3 1 4m-6-7 1-6-4 1-3 3m7-4 4 4 4 1"/>',
  photo: '<path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3.4"/>',
  play: '<path d="m8 5 12 7-12 7z" fill="currentColor"/>',
  pause: '<path d="M9 6v12m6-12v12" stroke-width="2.7"/>',
  restart: '<path d="M4 10a8 8 0 1 1 1 7m-1-7V5m0 5h5"/>',
  fullscreen: '<path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5"/>',
  exit: '<path d="M4 9h5V4m11 5h-5V4m0 16v-5h5M4 15h5v5"/>',
}
const svg = name => `<svg aria-hidden="true" viewBox="0 0 24 24">${iconPaths[name]}</svg>`
const formatTime = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
const views = {
  room: { label: 'Room view', position: [2.14, 2.55, 6.12], focus: [-.27, 1.36, -1.18], fov: 35 },
  sofa: { label: 'Sofa close-up', position: [-1.78, 1.72, 2.47], focus: [-.56, 1.15, -1.04], fov: 34 },
  side: { label: 'Side view', position: [3.89, 2.24, 3.46], focus: [-.58, 1.18, -1.01], fov: 38 },
}

let renderer
try {
  renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: true })
} catch {
  find('error').textContent = 'The living room needs WebGL 2. Open it in a current browser with hardware acceleration enabled.'
  find('error').hidden = false
  find('session').textContent = '3D unavailable'
  document.querySelectorAll('button, input, select').forEach(control => { control.disabled = true })
}

if (renderer) start()

function start() {
  renderer.setClearColor(0x5a4638)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.55))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  viewport.append(renderer.domElement)

  const world = new T.Scene()
  world.background = new T.Color(0x514137)
  const { cups, pillow } = buildRoom(world)
  const people = ['Sally', 'Olivia'].map(name => buildPerson(world, name))
  const camera = new T.PerspectiveCamera(35, 1, .085, 64)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.enablePan = false
  controls.minDistance = 2.35
  controls.maxDistance = 11.6
  controls.minPolarAngle = .48
  controls.maxPolarAngle = Math.PI * .51
  controls.minAzimuthAngle = -.96
  controls.maxAzimuthAngle = .86
  controls.rotateSpeed = .66
  controls.zoomSpeed = .69

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  let playback = { index: 0, elapsed: 0, playing: !reducedMotion, autoplay: true, speed: 1 }
  let captioning = true
  let selectedView = 'room'
  let cameraMove = null
  let previousFrame = null
  let lastSelection = -1
  let lastPlaying
  let lastLine = ''
  let needsPose = true
  const cameraButtons = [...document.querySelectorAll('[data-camera]')]
  const timeline = find('timeline')
  const playButton = find('play')
  const sceneButtons = scenes.map((scene, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'scene-button'
    button.setAttribute('aria-pressed', 'false')
    button.innerHTML = `<span class="scene-icon">${svg(scene.icon)}</span><span><strong>${scene.title}</strong><small>${scene.short}</small></span><span class="scene-length">${formatTime(scene.duration)}</span>`
    button.addEventListener('click', () => selectScene(index))
    find('scene-list').append(button)
    return button
  })
  find('restart').innerHTML = svg('restart')
  find('fullscreen').innerHTML = svg('fullscreen')

  function recalculateLens() {
    const aspect = viewport.clientWidth / Math.max(1, viewport.clientHeight)
    const fov = views[selectedView].fov
    const horizontalFit = aspect < 1 ? .99 : selectedView === 'sofa' ? 1.19 : 1.29
    camera.aspect = aspect
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(fov) / 2) * Math.max(1, horizontalFit / Math.max(.6, aspect))))
    camera.updateProjectionMatrix()
  }

  function setCamera(name, immediate = false) {
    selectedView = name
    const view = views[name]
    for (const button of cameraButtons) button.setAttribute('aria-pressed', String(button.dataset.camera === name))
    find('camera-label').textContent = view.label
    recalculateLens()
    const position = new T.Vector3(...view.position)
    const focus = new T.Vector3(...view.focus)
    if (immediate || reducedMotion) {
      camera.position.copy(position)
      controls.target.copy(focus)
      controls.update()
      cameraMove = null
      return
    }
    cameraMove = { position, focus, from: camera.position.clone(), oldFocus: controls.target.clone(), start: performance.now() }
  }

  controls.addEventListener('start', () => { cameraMove = null })
  for (const button of cameraButtons) button.addEventListener('click', () => setCamera(button.dataset.camera))
  const resize = new ResizeObserver(() => {
    renderer.setSize(Math.max(1, viewport.clientWidth), Math.max(1, viewport.clientHeight), false)
    recalculateLens()
  })
  resize.observe(viewport)
  setCamera('room', true)

  function selectScene(index) {
    playback = { ...playback, index, elapsed: 0, playing: true }
    needsPose = true
  }

  function togglePlay() {
    if (!playback.playing && playback.elapsed >= scenes[playback.index].duration) playback.elapsed = 0
    playback.playing = !playback.playing
    needsPose = true
  }

  playButton.addEventListener('click', togglePlay)
  find('restart').addEventListener('click', () => { playback.elapsed = 0; needsPose = true })
  timeline.addEventListener('input', () => {
    playback.elapsed = Number(timeline.value) / Number(timeline.max) * scenes[playback.index].duration
    needsPose = true
  })
  find('autoplay').addEventListener('click', event => {
    playback.autoplay = !playback.autoplay
    event.currentTarget.setAttribute('aria-checked', String(playback.autoplay))
  })
  find('captions').addEventListener('click', event => {
    captioning = !captioning
    event.currentTarget.setAttribute('aria-checked', String(captioning))
    needsPose = true
  })
  find('speed').addEventListener('change', event => { playback.speed = Number(event.currentTarget.value) })
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.target.closest?.('button, input, select, textarea, [contenteditable]')) return
    if (event.code === 'Space') { event.preventDefault(); togglePlay() }
    if (/^[1-5]$/.test(event.key)) selectScene(Number(event.key) - 1)
  })
  if (stage.requestFullscreen) {
    find('fullscreen').addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await stage.requestFullscreen()
      } catch {
        // Browsers can deny fullscreen when the page loses focus.
      }
    })
    document.addEventListener('fullscreenchange', () => {
      const fullscreen = Boolean(document.fullscreenElement)
      find('fullscreen').innerHTML = svg(fullscreen ? 'exit' : 'fullscreen')
      find('fullscreen').setAttribute('aria-label', fullscreen ? 'Exit fullscreen' : 'Fullscreen')
    })
  } else {
    find('fullscreen').hidden = true
  }

  function showPlayback(dialogue) {
    const scene = scenes[playback.index]
    if (lastSelection !== playback.index) {
      sceneButtons[lastSelection]?.setAttribute('aria-pressed', 'false')
      sceneButtons[playback.index].setAttribute('aria-pressed', 'true')
      find('scene-name').textContent = scene.title
      find('scene-detail').textContent = scene.detail
      find('duration').textContent = formatTime(scene.duration)
      lastSelection = playback.index
    }
    if (lastPlaying !== playback.playing) {
      const label = playback.playing ? 'Pause simulation' : 'Play simulation'
      playButton.innerHTML = svg(playback.playing ? 'pause' : 'play')
      playButton.setAttribute('aria-label', label)
      playButton.title = `${label} (Space)`
      find('status-dot').classList.toggle('playing', playback.playing)
      find('session').textContent = playback.playing ? 'Simulation running' : 'Simulation paused'
      lastPlaying = playback.playing
    }
    const stamp = formatTime(playback.elapsed)
    if (find('time').textContent !== stamp) find('time').textContent = stamp
    timeline.value = Math.round(playback.elapsed / scene.duration * Number(timeline.max))
    timeline.setAttribute('aria-valuetext', `${stamp} of ${formatTime(scene.duration)}`)
    const caption = captioning ? dialogue?.text ?? '' : ''
    if (lastLine !== caption) {
      find('caption').hidden = !caption
      find('speaker').textContent = caption ? dialogue.speaker : ''
      find('line').textContent = caption
      lastLine = caption
    }
  }

  renderer.setAnimationLoop(now => {
    const delta = previousFrame === null ? 0 : Math.min(.075, (now - previousFrame) / 1000)
    previousFrame = now
    const updated = playback.playing
    if (updated) playback = advancePlayback(playback, delta)
    if (needsPose || updated) {
      const sample = sampleScene(playback.index, playback.elapsed)
      for (const [i, person] of sample.people.entries()) {
        const avatar = people[i]
        avatar.pose(person.state, playback.elapsed, person.speaking)
        if (person.state.cup) {
          const side = i ? -1 : 1
          cups[i].position.copy(avatar.handPosition(side, side * -.062, -.088, .032))
          cups[i].rotation.y = person.state.yaw + (i ? Math.PI : 0)
        } else {
          cups[i].position.set(...cupSpots[i])
          cups[i].rotation.y = i ? Math.PI : 0
        }
      }
      const olivia = sample.people[1].state
      const lift = olivia.pillow ?? 0
      pillow.position.set(
        T.MathUtils.lerp(.43, olivia.x + .035, lift),
        T.MathUtils.lerp(.78, .802, lift) + Math.sin(Math.PI * lift) * .11,
        T.MathUtils.lerp(-1.48, olivia.z + .27, lift),
      )
      pillow.rotation.set(T.MathUtils.lerp(-.27, -.98, lift), -.31 * (1 - lift), -.37 * (1 - lift))
      showPlayback(sample.dialogue)
      needsPose = false
    }
    if (cameraMove) {
      const time = T.MathUtils.clamp((now - cameraMove.start) / 520, 0, 1)
      const weight = time * time * (3 - 2 * time)
      camera.position.lerpVectors(cameraMove.from, cameraMove.position, weight)
      controls.target.lerpVectors(cameraMove.oldFocus, cameraMove.focus, weight)
      if (time === 1) cameraMove = null
    }
    controls.update()
    renderer.render(world, camera)
  })
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const base = new URL(import.meta.env.BASE_URL, document.baseURI)
  addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('sw.js', base)).catch(error => {
      console.warn('Offline setup could not finish:', error.message)
    })
  })
}
