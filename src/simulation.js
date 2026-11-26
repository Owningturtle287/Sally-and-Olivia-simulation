const TAU = Math.PI * 2
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const mix = (a, b, t) => a + (b - a) * t
const smooth = x => x * x * (3 - 2 * x)
const ease = (at, start, end) => smooth(clamp((at - start) / (end - start), 0, 1))
const windowed = (at, start, end, fade = .55) => ease(at, start, start + fade) * (1 - ease(at, end - fade, end))
const angleMix = (a, b, weight) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * weight

export const cupSpots = [
  [-.48, .495, .939],
  [.48, .495, .939],
]

const seats = [
  { x: -.89, z: -.885, yaw: .18 },
  { x: -.244, z: -.87, yaw: -.14 },
]
const pickup = [
  { x: -.60, z: .51, yaw: .02 },
  { x: .61, z: .51, yaw: -.04 },
]
const names = ['Sally', 'Olivia']

function resting(person, time, smile = .24) {
  const side = person ? -1 : 1
  return {
    ...seats[person], walk: 0, phase: 0, seat: 1, bend: 0,
    lean: side * .12, look: side * .19 + Math.sin(time * .69 + person * 1.6) * .16,
    nod: 0, tilt: side * .02, smile, laugh: 0, right: null, left: null,
  }
}

function gesture(state, time, start, end, side, strong = 1) {
  const amount = windowed(time, start, end) * strong
  if (amount < .001) return
  const wave = Math.sin(time * 4)
  const base = .73 + (1 - state.seat) * .19
  state[side > 0 ? 'right' : 'left'] = {
    target: [side * (.244 + .042 * wave), base + .21 + .025 * wave, .30 + .07 * wave],
    amount,
  }
}

function breathe(t, i) {
  const state = resting(i, t, .19 + .07 * Math.sin(t * .7 + i))
  const glance = windowed(t, i ? 4.3 : 2.5, i ? 9.5 : 8.2, 1.25)
  state.look += (i ? -.60 : .60) * glance
  state.lean += (i ? -.34 : .30) * glance
  state.nod = .08 * Math.sin(t * 5) * windowed(t, 6 + i, 7.1 + i, .29)
  gesture(state, t, 3.6 + i * 2.25, 5.2 + i * 2.25, i ? 1 : -1, .68)
  return state
}

function chat(t, i) {
  const side = i ? -1 : 1
  const state = resting(i, t, .3)
  const facing = windowed(t, .05, 22, 1.25)
  state.look += side * .87 * facing
  state.yaw += side * .12 * facing
  state.lean += side * .42 * facing
  state.nod = .09 * Math.sin(t * 6) * windowed(t, i ? 4.1 : 8.5, i ? 5.65 : 10.1, .38)
  const laugh = windowed(t, i ? 13.1 : 12.65, 16.1 + i * .45, .58)
  state.laugh = laugh
  state.smile += laugh * .70 + facing * .11
  state.tilt -= side * .07 * laugh
  gesture(state, t, i ? 6.7 : 2.05, i ? 9.35 : 4.30, i ? -1 : 1)
  gesture(state, t, i ? 10.2 : 16.25, i ? 12.1 : 19.35, i ? 1 : -1, .83)
  return state
}

function walkPath(state, time, from, to, start, end) {
  if (time <= start) {
    Object.assign(state, from)
    return
  }
  if (time >= end) {
    Object.assign(state, to)
    return
  }
  const progress = ease(time, start, end)
  const dx = to.x - from.x
  const dz = to.z - from.z
  const distance = Math.hypot(dx, dz)
  if (distance < .001) {
    Object.assign(state, from, { yaw: angleMix(from.yaw, to.yaw, progress) })
    return
  }
  const direction = Math.atan2(dx, dz)
  const startTurn = ease(time, start, start + .52)
  const finishTurn = ease(time, end - .58, end)
  state.x = mix(from.x, to.x, progress)
  state.z = mix(from.z, to.z, progress)
  state.yaw = angleMix(angleMix(from.yaw, direction, startTurn), to.yaw, finishTurn)
  state.walk = windowed(time, start, end, .48)
  state.phase = distance * progress * TAU / .93 + Math.PI / 4
}

function route(state, time, stops) {
  for (let i = 1; i < stops.length; i++) {
    const [start, end, location] = stops[i]
    if (time <= end || i === stops.length - 1) {
      walkPath(state, time, stops[i - 1][2], location, start, end)
      return
    }
  }
}

function tea(t, i) {
  const state = resting(i, t, .23)
  const side = i ? -1 : 1
  const offset = i * .46
  const clock = t - offset
  const out = pickup[i]
  const seat = seats[i]
  const approach = { x: i ? .50 : -.82, z: -.04, yaw: side * .16 }
  const turnBack = { ...out, yaw: out.yaw + Math.PI }
  const turnFromSeat = { ...approach, yaw: side * .15 }
  route(state, clock, [[0, 0, seat], [2.1, 3.5, approach], [3.5, 4.75, out],
    [6.07, 7.7, { ...approach, yaw: Math.PI }],
    [7.7, 9.1, seat], [16.18, 17.58, turnFromSeat], [17.58, 18.90, out],
    [20.13, 20.65, turnBack], [20.65, 22.01, { ...approach, yaw: Math.PI }], [22.01, 23.40, seat],
  ])
  state.seat = 1 - windowed(clock, .94, 10.36, 1.27) - windowed(clock, 15.06, 24.72, 1.27)
  const reach = Math.max(windowed(clock, 4.73, 6.46, .56), windowed(clock, 18.88, 20.52, .55))
  state.bend = reach * .91
  state.nod = reach * .16
  state.look = reach * .23 * side + side * .71 * windowed(clock, 10.37, 15.47, .70)
  const holds = clock >= 5.63 && clock < 19.79
  const sipping = windowed(clock, 11.67 + i * .66, 13.81 + i * .61, .7)
  const holdTarget = [
    side * mix(.182, .025, sipping),
    mix(.885 + (1 - state.seat) * .30, 1.305, sipping),
    mix(.331, .182, sipping),
  ]
  const reachTarget = [side * .080, .667, .40]
  if (reach > .002 || holds) {
    state[i ? 'left' : 'right'] = {
      target: holdTarget.map((p, index) => mix(p, reachTarget[index], reach)),
      amount: holds ? 1 : reach,
      upright: true,
    }
  }
  state.cup = holds
  state.nod += sipping * .125
  state.smile += windowed(clock, 13.85, 15.1, .55) * .36
  return state
}

function explore(t, i) {
  const s = resting(i, t, .24)
  const seat = seats[i]
  const leftEdge = { x: -2.52, z: -.25, yaw: -1.72 }
  const doorway = { x: -3.40, z: -2.60, yaw: -2.49 }
  const nearSofa = { x: .81, z: -.10, yaw: 1.53 }
  const cabinet = { x: 2.50, z: -2.02, yaw: 2.82 }
  const corner = { x: 1.84, z: -.09, yaw: 2.42 }
  const stops = i
    ? [[0, 0, seat], [3.25, 5.12, nearSofa], [5.12, 6.9, corner], [6.9, 9.67, cabinet],
      [17.25, 19.7, corner], [19.7, 21.7, nearSofa], [21.7, 23.57, seat]]
    : [[0, 0, seat], [2.0, 3.18, { x: -.91, z: -.26, yaw: -.70 }], [3.18, 5.23, leftEdge],
      [5.23, 8.40, doorway], [16.15, 19.48, leftEdge], [19.48, 21.61, { x: -.91, z: -.26, yaw: 2.82 }], [21.61, 22.91, seat]]
  route(s, t, stops)
  s.seat = 1 - windowed(t, i ? 1.95 : .75, i ? 24.78 : 24.1, 1.29)
  const interest = windowed(t, i ? 9.4 : 8.2, i ? 16.95 : 15.95, .9)
  s.look = (i ? -.27 : .49) * interest + (i ? -.14 : .12) * Math.sin(t)
  s.nod = (i ? -.196 : -.11) * interest
  s.tilt *= 1 - interest
  gesture(s, t, i ? 13.15 : 11.2, i ? 15 : 12.9, i ? -1 : 1, .90)
  return s
}

function photo(t, i) {
  const side = i ? -1 : 1
  const state = resting(i, t, .24)
  const together = windowed(t, 1.15, 13.50, 1.9)
  state.lean += side * .96 * together
  state.x += side * .08 * together
  state.yaw *= 1 - together * .8
  state.look = mix(state.look, .11, together)
  state.tilt = side * .07 * together
  const grin = windowed(t, i ? 6.45 : 4.1, 12.65, .95)
  const pout = i ? windowed(t, 3.30, 6.75, .8) : 0
  state.smile += grin * .68 - pout * .63
  state.laugh = windowed(t, i ? 9.05 : 8.65, 11.93, .63)
  state.nod += .065 * pout - state.laugh * .10
  if (!i) {
    state.right = { target: [.682, 1.015, -.035], amount: together, upright: true }
  } else {
    const cushion = windowed(t, 1.6, 13.75, 1.66)
    const reaching = windowed(t, 1.23, 14.1, 1.05)
    state.pillow = cushion
    state.right = { target: [mix(.450, .205, cushion), mix(.80, .782, cushion), mix(-.13, .315, cushion)], amount: reaching }
    state.left = { target: [-.177, .790, .332], amount: cushion }
  }
  return state
}

export const scenes = [
  {
    title: 'A quiet afternoon', short: 'Settle in together', detail: 'Sally and Olivia settle in on the sofa.', icon: 'sofa', duration: 14, pose: breathe,
    dialogue: [[2.8, 5.24, 0, 'It feels good to sit down for a minute.'], [6.35, 8.7, 1, 'I could stay right here all afternoon.']],
  },
  {
    title: 'Catching up', short: 'Talk and share a laugh', detail: 'A little story turns into a shared laugh.', icon: 'chat', duration: 23, pose: chat,
    dialogue: [[1.7, 5.7, 0, 'I finally found the remote. Want to guess where it was?'], [6.3, 9.0, 1, 'Under the cushion again?'], [9.6, 12.32, 0, 'In the kitchen, next to my coffee.'], [16.15, 19.9, 1, 'Okay, that explains why the couch got searched twice.']],
  },
  {
    title: 'Tea break', short: 'Reach, pick up, and sip', detail: 'They fetch their mugs, sit down, and take a sip.', icon: 'cup', duration: 26, pose: tea,
    dialogue: [[.1, 1.78, 0, 'Tea before it gets cold?'], [9.8, 11.55, 1, 'That sounds perfect.'], [14.0, 15.19, 0, 'Still warm.']],
  },
  {
    title: 'Around the room', short: 'Get up and look around', detail: 'Sally heads to the doorway while Olivia explores the cabinet.', icon: 'walk', duration: 26, pose: explore,
    dialogue: [[.25, 2.19, 0, 'The light out there is lovely.'], [12.5, 15.28, 1, 'I like the dried branches up here.'], [23.45, 25.95, 0, 'All right, back to the sofa.']],
  },
  {
    title: 'Photo moment', short: 'Lean in for a picture', detail: 'A playful look gives way to a smile and a side hug.', icon: 'photo', duration: 15, pose: photo,
    dialogue: [[.55, 2.6, 0, 'Come a little closer.'], [4.11, 6.22, 1, 'This is my serious face.'], [7.0, 8.95, 0, 'I give it about two seconds.']],
  },
]

export function sampleScene(index, elapsed) {
  const scene = scenes[index]
  const time = clamp(elapsed, 0, scene.duration)
  const cue = scene.dialogue.find(([start, end]) => time >= start && time < end)
  return {
    people: names.map((name, i) => ({ name, state: scene.pose(time, i), speaking: i === cue?.[2] })),
    dialogue: cue && { speaker: names[cue[2]], text: cue[3] },
  }
}

export function advancePlayback(playback, seconds) {
  if (!playback.playing) return playback
  let { elapsed, index, playing } = playback
  elapsed += Math.max(0, seconds) * playback.speed
  while (elapsed >= scenes[index].duration) {
    if (!playback.autoplay) {
      elapsed = scenes[index].duration
      playing = false
      break
    }
    elapsed -= scenes[index].duration
    index = (index + 1) % scenes.length
  }
  return { ...playback, elapsed, index, playing }
}
