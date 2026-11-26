import * as T from 'three'
import { box, cylinder, group, line, matte, mesh, oval, textile, torus } from './stagecraft.js'

const up = new T.Vector3(0, 1, 0)
const v = (x, y, z) => new T.Vector3(x, y, z)
const clamp = T.MathUtils.clamp

const profiles = {
  Sally: {
    knit: true, skin: 0xc78e70, blush: 0xc58975, hair: 0x302421, shine: 0x48332a, eyes: 0x604838,
    denim: '#3d5364', foot: 0x302f32, shoulders: .222, width: 1.08, height: 1.025, phase: .35,
  },
  Olivia: {
    knit: false, skin: 0xe1ae90, blush: 0xd49882, hair: 0x3b2d27, shine: 0x584137, eyes: 0x64726d,
    denim: '#536877', foot: 0x3e3834, shoulders: .193, width: .95, height: .977, phase: 2.5,
  },
}

function shapedSurface(rings, segments = 40) {
  const positions = []
  const uv = []
  const indices = []
  for (let row = 0; row < rings.length; row++) {
    const [height, rx, rz, offset = 0] = rings[row]
    for (let column = 0; column <= segments; column++) {
      const angle = column / segments * Math.PI * 2
      positions.push(Math.sin(angle) * rx, height, Math.cos(angle) * rz + offset)
      uv.push(column / segments, row / (rings.length - 1))
      if (row && column) {
        const a = row * (segments + 1) + column
        const b = a - segments - 1
        indices.push(b - 1, b, a, b - 1, a, a - 1)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function hairCap(parent, material, longHair) {
  const positions = []
  const indices = []
  const columns = 50
  for (let row = 0; row <= 21; row++) {
    for (let column = 0; column <= columns; column++) {
      const angle = column / columns * Math.PI * 2
      const end = 2.28 - 1.02 * Math.max(0, Math.cos(angle)) ** 2 + (longHair ? .07 : 0)
      const a = .001 + end * row / 21
      positions.push(.135 * Math.sin(angle) * Math.sin(a), .036 + .165 * Math.cos(a), .135 * Math.cos(angle) * Math.sin(a) - .021)
      if (row && column) {
        const b = row * (columns + 1) + column
        const t = b - columns - 1
        indices.push(t - 1, b, t, t - 1, b - 1, b)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(parent, geo, material, 0, 0, 0)
}

function hairLock(parent, material, points, width) {
  const curve = new T.CatmullRomCurve3(points.map(p => v(...p)))
  const geometry = new T.TubeGeometry(curve, 18, 1, 8, false)
  const positions = geometry.attributes.position
  for (let row = 0; row <= 18; row++) {
    const amount = row / 18
    const center = curve.getPointAt(amount)
    const radius = width * (.06 + Math.sin(Math.PI * amount) ** .52 * .94)
    for (let side = 0; side <= 8; side++) {
      const i = row * 9 + side
      positions.setXYZ(i,
        center.x + (positions.getX(i) - center.x) * radius,
        center.y + (positions.getY(i) - center.y) * radius,
        center.z + (positions.getZ(i) - center.z) * radius * .64)
    }
  }
  positions.needsUpdate = true
  geometry.computeVertexNormals()
  return mesh(parent, geometry, material, 0, 0, 0)
}

function hair(head, design) {
  const dark = matte(design.hair)
  const highlight = matte(design.shine)
  hairCap(head, dark, !design.knit)
  if (design.knit) {
    oval(head, dark, .033, -.035, -.112, .091, .09, .074)
    for (let i = 0; i < 10; i++) {
      const offset = (i - 4.5) * .005
      hairLock(head, i % 4 === 1 ? highlight : dark, [
        [-.073 + offset, .169 + offset * .26, .077], [-.025 + offset, .163 + offset * .72, .124],
        [.051 + offset, .129 + offset * .91, .12], [.105 + offset * .56, .061 + offset * .5, .07],
        [.132 + offset * .34, -.055, .023],
      ], .011)
    }
    for (const side of [-1, 1]) {
      hairLock(head, dark, [[side * .103, .133, .065], [side * .125, .052, .075], [side * .118, -.043, .065], [side * .101, -.125, .066]], .014)
    }
  } else {
    oval(head, dark, 0, -.112, -.084, .132, .217, .067)
    for (const side of [-1, 1]) {
      const fall = group(head, side * .028, .08, .013)
      for (let i = 0; i < 11; i++) {
        const layer = (i - 5) * .009
        const depth = i / 10
        hairLock(fall, i % 4 === 2 ? highlight : dark, [
          [(-.022 + layer * .36) * side, .105 - depth * .009, .074],
          [( .067 + layer * .39) * side, .07 - depth * .014, .101 - depth * .021],
          [( .097 + layer * .34) * side, -.039, .086 - depth * .069],
          [( .081 + layer) * side, -.170, .058 - depth * .059],
          [( .113 + layer) * side, -.28 + depth * .032, .118 - depth * .121],
          [( .139 + layer * .62) * side, -.41 + .08 * depth, .157 - depth * .145],
        ], .018 + .007 * depth)
      }
    }
  }
}

function face(head, design, skin) {
  const width = design.knit ? 1.04 : .96
  const shape = [
    [-.159, .003, .003, .011],
    [-.152, .050, .042, .014],
    [-.133, .078, .069, .010],
    [-.10, .098, .093, .004],
    [-.059, .110, .108, .003],
    [-.016, .120, .108, .003],
    [.027, .122, .104, .000],
    [.069, .117, .106, -.005],
    [.105, .108, .100, -.009],
    [.137, .080, .082, -.013],
    [.162, .048, .054, -.015],
    [.173, .002, .002, -.017],
  ].map(([y, x, z, offset]) => [y, x * width, z, offset])
  mesh(head, shapedSurface(shape), skin, 0, 0, 0)
  const earShade = matte(design.blush)
  const brow = matte(design.hair)
  const eyes = []
  for (const side of [-1, 1]) {
    const ear = oval(head, skin, side * .113 * width, -.033, -.009, .022, .038, .015)
    ear.rotation.z = side * -.19
    oval(head, earShade, side * .122 * width, -.036, .001, .010, .021, .009)
    if (design.knit) {
      torus(head, matte(0xab7750, { metalness: .65 }), side * .123, -.074, .008, .013, .0027)
    }
    const eye = group(head, side * .053 * width, .035, .096)
    eye.rotation.y = side * .20
    oval(eye, earShade, 0, 0, -.001, .040, .020, .012)
    const blink = group(eye)
    oval(blink, matte(0xf5e9df, { roughness: .62 }), 0, 0, .003, .033, .012, .012)
    const iris = group(blink, 0, 0, .014)
    oval(iris, matte(design.eyes), 0, 0, 0, .0113, .0118, .004)
    oval(iris, matte(0x261e1c), 0, 0, .003, .0068, .0074, .0025)
    oval(iris, new T.MeshBasicMaterial({ color: 0xfff4e7 }), -.0032, .0047, .005, .0032, .0032, .0016)
    line(blink, brow, [[-.034, 0, .006], [-.018, .011, .014], [0, .014, .015], [.019, .009, .013], [.034, -.001, .005]], .0026)
    const eyebrow = group(eye, 0, .033, -.004)
    hairLock(eyebrow, brow, [[-.039, -.007, .002], [-.015, .001, .012], [.011, .004, .011], [.038, -.004, .002]], .0048)
    eyes.push({ blink, iris, eyebrow })
  }
  oval(head, skin, 0, .006, .102, .018, .041, .023).rotation.x = .28
  oval(head, skin, 0, -.023, .127, .024, .018, .024)
  for (const side of [-1, 1]) {
    oval(head, skin, side * .016, -.031, .12, .015, .013, .016)
    oval(head, matte(0x895947), side * .013, -.038, .133, .0055, .003, .003)
  }

  function lipSurface(material) {
    const positions = new Float32Array(17 * 2 * 3)
    const geometry = new T.BufferGeometry()
    const indices = []
    for (let i = 0; i < 16; i++) {
      const j = i * 2
      indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
    }
    geometry.setIndex(indices)
    geometry.setAttribute('position', new T.BufferAttribute(positions, 3).setUsage(T.DynamicDrawUsage))
    const object = mesh(head, geometry, material, 0, 0, 0)
    object.frustumCulled = false
    object.castShadow = false
    return geometry
  }

  const lips = lipSurface(matte(design.knit ? 0xab6c60 : 0xb87870))
  const mouth = lipSurface(matte(0x633831))
  const teeth = lipSurface(matte(0xeadbca))
  return (expression, gaze, time, speech) => {
    const blinkPhase = (time + design.phase) % 4.59
    const blink = blinkPhase < .17 ? Math.sin(Math.PI * blinkPhase / .17) : 0
    for (const [i, eye] of eyes.entries()) {
      eye.blink.scale.y = Math.max(.065, 1 - blink * .96 - expression * .16)
      eye.iris.position.x = gaze * .009
      eye.eyebrow.position.y = .034 + speech * .003 + expression * .002
      eye.eyebrow.rotation.z = (i ? -1 : 1) * expression * .055
    }
    const opening = .0016 + Math.max(0, expression) * .009 + speech * .017
    const width = .037 + Math.max(0, expression) * .012 + speech * .001
    for (const [geo, kind] of [[lips, 'lips'], [mouth, 'mouth'], [teeth, 'teeth']]) {
      const p = geo.attributes.position
      for (let i = 0; i <= 16; i++) {
        const t = i / 8 - 1
        const fullness = Math.max(0, 1 - t * t) ** .72
        const base = -.070 - speech * .003 + t * t * expression * .019
        const x = t * width * (kind === 'teeth' ? .88 : 1)
        const z = .110 - t * t * .010 + fullness * .002
        const top = base + opening * .44 * fullness
        const bottom = base - opening * .56 * fullness
        const upper = kind === 'lips' ? top + .006 * fullness : top
        const lower = kind === 'lips' ? bottom - .005 * fullness : kind === 'teeth' ? top - opening * .33 * fullness : bottom
        const lift = kind === 'lips' ? 0 : kind === 'mouth' ? .0015 : .0023
        p.setXYZ(i * 2, x, upper, z + lift)
        p.setXYZ(i * 2 + 1, x, lower, z + lift)
      }
      p.needsUpdate = true
      geo.computeVertexNormals()
    }
  }
}

function segment(parent, material, radiusTop, radiusBottom, length) {
  const form = [
    [0, .002, .002], [.035, radiusBottom * .74, radiusBottom * .71],
    [.14, radiusBottom, radiusBottom * .93], [.46, (radiusTop + radiusBottom) * .55, (radiusTop + radiusBottom) * .51],
    [.76, radiusTop, radiusTop * .94], [.94, radiusTop * .87, radiusTop * .81], [1, .003, .003],
  ]
  const object = mesh(parent, shapedSurface(form, 26), material, 0, 0, 0)
  object.scale.y = length
  return object
}

function fit(object, a, b, overlap = .062) {
  const d = b.clone().sub(a)
  object.quaternion.setFromUnitVectors(up, d.clone().normalize())
  object.position.copy(a).addScaledVector(d, -overlap / d.length())
  object.scale.y = d.length() + overlap * 2
}

function joint(a, b, first, second, bend) {
  const axis = b.clone().sub(a)
  const distance = clamp(axis.length(), .009, first + second - .001)
  axis.normalize()
  const along = (first * first - second * second + distance * distance) / (2 * distance)
  const offset = Math.sqrt(Math.max(0, first * first - along * along))
  const side = bend.clone().addScaledVector(axis, -bend.dot(axis)).normalize()
  return a.clone().addScaledVector(axis, along).addScaledVector(side, offset)
}

function hand(parent, material, side, watch) {
  const hand = group(parent)
  oval(hand, material, 0, -.020, 0, .034, .055, .022)
  for (let i = 0; i < 4; i++) {
    const finger = oval(hand, material, (i - 1.5) * .014, -.062, .009, .0085, .030 - Math.abs(i - 1.5) * .004, .009)
    finger.rotation.x = -.2
  }
  oval(hand, material, .032 * -side, -.028, .012, .012, .027, .011).rotation.z = -.5 * side
  if (watch) {
    const band = matte(0x744a3f)
    cylinder(hand, band, 0, .019, 0, .027, .027, .017).scale.z = .85
    oval(hand, matte(0xcaa475, { metalness: .4 }), 0, .019, .024, .021, .023, .006)
    oval(hand, matte(0xe1d5b9), 0, .019, .029, .015, .018, .003)
  }
  return hand
}

function blinkSpeech(time) {
  return (.36 + .64 * Math.abs(Math.sin(time * 18))) * (.62 + .38 * Math.sin(time * 8.7) ** 2)
}

export function buildPerson(scene, name) {
  const design = profiles[name]
  const root = group(scene)
  root.name = name
  const skin = matte(design.skin, { roughness: .74 })
  const fabricMap = design.knit ? textile('#b6b9bc', '#e7e3dd', 'knit') : textile('#e4d4bc', '#543c34', 'check')
  fabricMap.repeat.set(5, 3)
  const fabric = matte(0xffffff, { map: fabricMap })
  const trim = matte(design.knit ? 0xaeb2b5 : 0xa37d6a)
  const denimMap = textile(design.denim, '#a5a4a0')
  denimMap.repeat.set(4, 3)
  const denim = matte(0xffffff, { map: denimMap })
  const seam = matte(design.knit ? 0x4d5761 : 0x657583)
  const footwear = matte(design.foot)
  const torso = group(root)
  const body = [
    [-.09, .129, .090, -.011], [-.049, .185, .102, -.009], [.039, .187, .109, -.007], [.127, .163, .096, -.009],
    [.225, .171, .108, .006], [.318, .192, .119, .017], [.410, .199, .098, -.003], [.457, .168, .080, -.015],
    [.49, .093, .063, -.01], [.506, .068, .054, -.008],
  ].map(([a, b, c, d]) => [a, b * design.width, c * design.width, d])
  mesh(torso, shapedSurface(body), fabric, 0, 0, 0)
  oval(torso, denim, 0, -.105, -.024, .164 * design.width, .108, .118)
  if (design.knit) torus(torso, trim, 0, .497, -.009, .066, .009).rotateX(Math.PI / 2).scale.set(1, .86, 1)
  cylinder(torso, skin, 0, .534, -.008, .052, .062, .113)
  const head = group(torso, 0, .683, .003)
  const animateFace = face(head, design, skin)
  hair(head, design)

  const legs = []
  const arms = []
  for (const side of [-1, 1]) {
    const upper = segment(root, denim, .090 * design.width, .070, .45)
    const lower = segment(root, denim, .067, .049, .43)
    const shoe = group(root)
    oval(shoe, footwear, 0, -.018, .043, .061, .051, .126)
    oval(shoe, seam, 0, -.054, .047, .058, .012, .116)
    legs.push({ side, upper, lower, shoe })

    const upperArm = segment(root, fabric, design.knit ? .064 : .070, design.knit ? .049 : .055, .286)
    const forearm = segment(root, design.knit ? fabric : skin, design.knit ? .050 : .041, design.knit ? .035 : .026, .246)
    const palm = hand(root, skin, side, design.knit && side === 1)
    arms.push({ side, upperArm, forearm, palm })
  }

  function pose(state, time, speaking) {
    root.position.set(state.x, 0, state.z)
    root.rotation.y = state.yaw
    root.scale.setScalar(design.height)
    const step = Math.sin(state.phase)
    const walking = state.walk
    const laughter = state.laugh * (.5 + .5 * Math.sin(time * 16))
    const breath = Math.sin(time * 2 + design.phase)
    const pelvis = .955 - .327 * state.seat - .12 * state.bend + Math.abs(step) * .025 * walking
    torso.position.set(step * walking * .019, pelvis + laughter * .014, -.125 * state.seat)
    torso.rotation.set(state.seat * -.078 + state.bend * .54 + walking * .075, -.052 * step * walking, state.lean * -.095 + .013 * breath)
    const headTurn = state.look
    head.rotation.y = headTurn * .72 + Math.sin(time * .9 + design.phase) * .022
    head.rotation.x = state.nod + state.bend * -.19 + Math.sin(time * 2.12) * .023 + laughter * -.04
    head.rotation.z = -.041 * headTurn - .08 * state.lean + state.tilt
    const talk = speaking ? blinkSpeech(time + design.phase) : state.laugh * (.2 + laughter * .68)
    animateFace(state.smile, headTurn, time, talk)
    torso.updateMatrix()

    for (const { side, upper, lower, shoe } of legs) {
      const swing = Math.sin(state.phase + (side > 0 ? Math.PI : 0))
      const lift = .095 * Math.max(0, Math.cos(state.phase + (side > 0 ? Math.PI : 0))) ** 1.4
      const ankle = v(side * (.089 + .018 * state.seat), .067 + lift * walking, .015 + .46 * state.seat + swing * .25 * walking)
      const hip = v(side * .091 * design.width, -.045, -.018).applyMatrix4(torso.matrix)
      const knee = joint(hip, ankle, .448, .425, v(side * .13, 0, 1))
      fit(upper, knee, hip)
      fit(lower, ankle, knee, .046)
      shoe.position.copy(ankle)
      shoe.rotation.y = side * (.09 + state.seat * .085)
      shoe.rotation.x = .15 * walking * swing
    }

    for (const { side, upperArm, forearm, palm } of arms) {
      const shoulder = v(side * design.shoulders, .401, -.006).applyMatrix4(torso.matrix)
      const counterSwing = Math.sin(state.phase + (side > 0 ? 0 : Math.PI))
      let target = v(side * (.246 - .092 * state.seat), pelvis - .065 + state.seat * .192, .01 + state.seat * .29 + counterSwing * walking * .17)
      const active = side === 1 ? state.right : state.left
      if (active) target.lerp(v(...active.target), active.amount)
      const reach = target.clone().sub(shoulder)
      if (reach.length() > .505) target.copy(shoulder).add(reach.setLength(.505))
      const elbow = joint(shoulder, target, .277, .248, v(side * 1.1, -.65, -.35))
      fit(upperArm, elbow, shoulder, .041)
      fit(forearm, target, elbow, .035)
      palm.position.copy(target)
      palm.quaternion.setFromUnitVectors(up, elbow.clone().sub(target).normalize())
      if (active?.upright) palm.quaternion.slerp(new T.Quaternion(), active.amount * .92)
    }
  }

  function handPosition(side, x = 0, y = 0, z = 0) {
    return arms[side > 0 ? 1 : 0].palm.localToWorld(v(x, y, z))
  }

  return { root, pose, handPosition }
}
