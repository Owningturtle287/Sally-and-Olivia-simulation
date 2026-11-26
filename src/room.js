import * as T from 'three'
import { box, canvasTexture, cup, cylinder, group, line, matte, mesh, oval, random, textile, torus } from './stagecraft.js'

const cream = matte(0xe5cfad)
const shadowCream = matte(0xb69c7b)
const wood = matte(0x633b28, { roughness: .55 })
const darkWood = matte(0x39271e)
const gold = matte(0xa2754c, { metalness: .36, roughness: .52 })
const ivory = matte(0xece0c8)
const black = matte(0x292521)

function floorTexture() {
  return canvasTexture(1024, 768, (ctx, width, height) => {
    const rng = random(103)
    ctx.fillStyle = '#493026'
    ctx.fillRect(0, 0, width, height)
    const rows = 23
    const plankHeight = height / rows
    for (let j = 0; j < rows; j++) {
      let x = -(j % 3) * 102
      while (x < width) {
        const length = 190 + rng() * 160
        const y = j * plankHeight
        const shade = 30 + rng() * 13
        ctx.fillStyle = `hsl(${19 + rng() * 9} 32% ${shade}%)`
        ctx.fillRect(x, y, length - 1, plankHeight - 1)
        for (let k = 0; k < 31; k++) {
          const threadX = x + rng() * length
          const threadY = y + rng() * plankHeight
          ctx.strokeStyle = k % 2 ? '#efbb8220' : '#35201836'
          ctx.beginPath()
          ctx.moveTo(threadX, threadY)
          ctx.bezierCurveTo(threadX + 10, threadY - 1, threadX + 23, threadY + 1, Math.min(threadX + 68 * rng(), x + length - 1), threadY)
          ctx.stroke()
        }
        x += length
      }
    }
  })
}

function rugTexture() {
  return canvasTexture(900, 640, (ctx, width, height) => {
    ctx.fillStyle = '#ba996f'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#574334'
    ctx.fillRect(9, 9, width - 18, height - 18)
    ctx.fillStyle = '#916e54'
    ctx.fillRect(48, 48, width - 96, height - 96)
    ctx.fillStyle = '#b99e7b'
    ctx.fillRect(64, 64, width - 128, height - 128)
    ctx.strokeStyle = '#e0c59b'
    for (const margin of [14, 19, 42, 54, 68, 73]) ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2)
    function leaf(x, y, angle, scale, color) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(scale, scale)
      ctx.strokeStyle = color
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(0, 10)
      ctx.quadraticCurveTo(-11, 4, 0, -13)
      ctx.quadraticCurveTo(11, 4, 0, 10)
      ctx.moveTo(0, 11)
      ctx.lineTo(0, -12)
      ctx.stroke()
      ctx.restore()
    }
    for (let x = 32; x < width - 25; x += 15) {
      leaf(x, 31, 1.1 + (x % 2) * .7, .69, '#d9b98e')
      leaf(x, height - 31, 1.1 + (x % 2) * .7, .69, '#d9b98e')
    }
    for (let y = 49; y < height - 45; y += 15) {
      leaf(31, y, (y % 2 - .5) * 1.3, .69, '#d9b98e')
      leaf(width - 31, y, (y % 2 - .5) * 1.3, .69, '#d9b98e')
    }
    for (let x = 116; x < width - 90; x += 83) {
      for (let y = 109; y < height - 75; y += 70) {
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
          leaf(x + Math.sin(angle) * 10, y - Math.cos(angle) * 10, angle, .72, '#83634b')
        }
      }
    }
    const rng = random(8)
    for (let i = 0; i < 37000; i++) {
      ctx.fillStyle = i % 3 ? '#33251c25' : '#fff3d63c'
      ctx.fillRect(rng() * width, rng() * height, rng() * 4, 1)
    }
  })
}

function wallArt() {
  return canvasTexture(384, 464, (ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, w, h)
    gradient.addColorStop(0, '#aa9062')
    gradient.addColorStop(.55, '#716448')
    gradient.addColorStop(1, '#464537')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#846449'
    ctx.fillRect(0, 348, w, 116)
    const rng = random(912)
    for (let i = 0; i < 2700; i++) {
      const x = rng() * w
      const y = rng() * h
      ctx.fillStyle = i % 2 ? '#e5bd692a' : '#242d2026'
      ctx.fillRect(x, y, 3 + rng() * 11, 2 + rng() * 6)
    }
    ctx.fillStyle = '#503b2b'
    ctx.beginPath()
    ctx.ellipse(192, 404, 114, 16, -.07, 0, Math.PI * 2)
    ctx.fill()
    const jar = ctx.createLinearGradient(100, 0, 245, 0)
    jar.addColorStop(0, '#524632')
    jar.addColorStop(.35, '#a89165')
    jar.addColorStop(.65, '#c1a977')
    jar.addColorStop(1, '#655741')
    ctx.fillStyle = jar
    ctx.beginPath()
    ctx.moveTo(135, 267)
    ctx.bezierCurveTo(160, 263, 195, 275, 216, 265)
    ctx.bezierCurveTo(205, 310, 249, 312, 230, 378)
    ctx.quadraticCurveTo(183, 410, 131, 386)
    ctx.bezierCurveTo(93, 352, 155, 308, 135, 267)
    ctx.fill()
    for (let i = 0; i < 21; i++) {
      const x = 54 + rng() * 260
      const y = 46 + rng() * 181
      ctx.strokeStyle = '#4e5139'
      ctx.lineWidth = 2 + rng() * 3
      ctx.beginPath()
      ctx.moveTo(179, 276)
      ctx.quadraticCurveTo((x + 179) * .51, 165, x, y)
      ctx.stroke()
      for (let j = 0; j < 7; j++) {
        ctx.fillStyle = ['#c59353', '#b9a36b', '#d5b87c', '#8d633a'][j % 4]
        ctx.beginPath()
        ctx.ellipse(x + (rng() - .5) * 42, y + (rng() - .5) * 29, 3 + rng() * 12, 3 + rng() * 8, rng(), 0, Math.PI * 2)
        ctx.fill()
      }
    }
    for (const [x, y] of [[92, 381], [262, 387], [286, 372]]) {
      const fruit = ctx.createRadialGradient(x - 7, y - 8, 2, x, y, 23)
      fruit.addColorStop(0, '#e5ac5b')
      fruit.addColorStop(1, '#9a542d')
      ctx.fillStyle = fruit
      ctx.beginPath()
      ctx.ellipse(x, y, 20, 16, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  })
}

function painting(parent, x, y, z, width, height) {
  box(parent, darkWood, x, y, z, width, height, .055, .015)
  box(parent, gold, x, y, z + .032, width - .045, height - .045, .03, .008)
  box(parent, matte(0xffffff, { map: wallArt() }), x, y, z + .05, width - .103, height - .103, .012)
}

function opening(room) {
  const doorway = group(room, -2.66, 0, -3.49)
  const daylight = new T.MeshBasicMaterial({ color: 0xd4e7eb })
  const distantWall = matte(0x9da4a0)
  box(doorway, distantWall, 0, 1.22, -1.24, 3.6, 2.44, .08)
  box(doorway, matte(0xa39178), 0, -.02, -.64, 3.3, .07, 1.45)
  box(doorway, distantWall, -.93, 1.23, -.62, .07, 2.46, 1.28)
  box(doorway, distantWall, .94, 1.23, -.62, .07, 2.46, 1.28)
  box(doorway, matte(0xafaba0), 0, 2.43, -.62, 2, .09, 1.32)
  box(doorway, daylight, 0, 1.53, -1.17, 1.82, 1.37, .05)
  for (const x of [-.89, -.30, .30, .89]) box(doorway, ivory, x, 1.52, -1.11, .045, 1.44, .07)
  for (let row = 0; row < 14; row++) box(doorway, cream, 0, .90 + row * .093, -1.11, 1.8, .016, .04)
  box(doorway, ivory, 0, .82, -1.09, 1.98, .07, .18)
  box(doorway, matte(0xa99179), 0, .39, -1.07, 1.77, .75, .16)
  box(doorway, cream, 0, .78, -1.04, 1.96, .052, .31)
  for (const x of [-.99, .99]) {
    box(doorway, cream, x, 1.24, .035, .135, 2.48, .135, .014)
    box(doorway, shadowCream, x * .961, 1.24, .11, .026, 2.48, .02, .005)
  }
  box(doorway, cream, 0, 2.50, .045, 2.115, .14, .14, .013)
  box(doorway, shadowCream, 0, 2.458, .115, 1.995, .025, .018, .004)
  const ceilingLight = new T.MeshBasicMaterial({ color: 0xfff4dc })
  cylinder(doorway, gold, .06, 2.31, -.75, .018, .018, .16)
  oval(doorway, ceilingLight, .06, 2.21, -.75, .245, .047, .18)
}

function couch(room) {
  const sofa = group(room, -.51, 0, -1.64)
  const upholsteryMap = textile('#423b36', '#b1a299')
  upholsteryMap.repeat.set(6, 5)
  const upholstery = matte(0xffffff, { map: upholsteryMap })
  const piping = matte(0x413731)
  for (const x of [-1.62, 1.62]) {
    for (const z of [-.49, .53]) box(sofa, darkWood, x, .095, z, .16, .19, .14, .025)
  }
  box(sofa, upholstery, 0, .284, 0, 3.77, .35, 1.40, .105)
  box(sofa, piping, 0, .169, .695, 3.51, .04, .035, .012)
  box(sofa, upholstery, 0, .848, -.535, 3.68, .86, .34, .10)
  for (const x of [-1.07, 0, 1.07]) {
    const seat = box(sofa, upholstery, x, .488, .116, 1.045, .218, 1.11, .10)
    seat.rotation.y = x * .008
    box(sofa, piping, x, .497, .668, 1.005, .023, .022, .01)
    const back = box(sofa, upholstery, x, .904, -.34, 1.069, .72, .31, .135)
    back.rotation.x = -.13
    line(sofa, piping, [[x - .44, 1.228, -.21], [x, 1.253, -.21], [x + .44, 1.228, -.21]], .009)
  }
  for (const x of [-1.76, 1.76]) {
    box(sofa, upholstery, x, .538, .023, .38, .64, 1.40, .148)
    line(sofa, piping, [[x - .13, .69, .735], [x, .758, .76], [x + .13, .69, .735]], .008)
  }
  const throwMap = textile('#a28361', '#ebcdb1')
  throwMap.repeat.set(3, 3)
  const throwFabric = matte(0xffffff, { map: throwMap })
  const blanket = box(sofa, throwFabric, -1.28, .668, .05, .48, .075, 1.05, .035)
  blanket.rotation.z = -.09
  const drape = box(sofa, throwFabric, -1.28, .423, .605, .46, .50, .065, .027)
  drape.rotation.x = -.09
  for (let i = 0; i < 11; i++) cylinder(sofa, shadowCream, -1.48 + i * .04, .155, .63, .004, .004, .069, 8)
  const pillow = group(room, .43, .78, -1.48)
  pillow.rotation.set(-.27, -.31, -.37)
  box(pillow, ivory, 0, 0, 0, .47, .49, .18, .088)
  const stitch = matte(0xcbb899)
  for (const margin of [.145, .165]) {
    line(pillow, stitch, [[-margin, -margin, .092], [-margin, margin, .092], [margin, margin, .092], [margin, -margin, .092], [-margin, -margin, .092]], .003)
  }
  for (let i = 0; i < 8; i++) {
    torus(pillow, stitch, -.102 + (i % 4) * .067, i < 4 ? .055 : -.055, .096, .024, .003).scale.set(.57, 1, 1)
  }
  return pillow
}

function archShape(width, height) {
  const shape = new T.Shape()
  const radius = width / 2
  shape.moveTo(-radius, 0)
  shape.lineTo(radius, 0)
  shape.lineTo(radius, height - radius)
  shape.absarc(0, height - radius, radius, 0, Math.PI, false)
  shape.lineTo(-radius, 0)
  return shape
}

function cabinet(room) {
  const cabinet = group(room, 2.27, 0, -2.99)
  box(cabinet, shadowCream, 0, .91, 0, 2.38, 1.83, .51, .035)
  box(cabinet, cream, 0, .133, .09, 2.49, .24, .57, .026)
  box(cabinet, cream, 0, 1.72, .045, 2.64, .095, .63, .021)
  box(cabinet, ivory, 0, 1.806, .04, 2.72, .085, .68, .022)
  box(cabinet, cream, 0, 1.655, .29, 2.46, .061, .07, .01)
  for (let x = -1.17; x <= 1.18; x += .084) oval(cabinet, cream, x, 1.627, .319, .025, .028, .01)
  for (const x of [-.57, .57]) {
    mesh(cabinet, new T.ShapeGeometry(archShape(.94, 1.3), 32), matte(0x2b211a), x, .26, .259)
    const top = 1.092
    for (const s of [-1, 1]) box(cabinet, ivory, x + s * .476, .675, .30, .07, .834, .08, .016)
    torus(cabinet, ivory, x, top, .301, .474, .037, Math.PI)
    torus(cabinet, shadowCream, x, top, .326, .438, .008, Math.PI)
    box(cabinet, wood, x, .728, .267, .824, .029, .16, .009)
    box(cabinet, gold, x, .725, .355, .82, .01, .016, .004)
    for (let i = 0; i < 4; i++) box(cabinet, matte([0x645347, 0x754739, 0x7f7652, 0x534e41][i]), x - .24 + i * .076, .411, .29, .062, .244 - i * .026, .109, .008)
    oval(cabinet, gold, x + .15, .796, .322, .16, .052, .079)
    cylinder(cabinet, matte(0x9b7558), x - .20, .832, .305, .063, .05, .16)
  }
  for (const x of [-1.16, 0, 1.16]) {
    box(cabinet, cream, x, .886, .311, .091, 1.19, .10, .013)
    for (const offset of [-.022, 0, .022]) box(cabinet, ivory, x + offset, .89, .368, .008, .98, .011, .004)
    box(cabinet, ivory, x, 1.46, .339, .148, .095, .13, .02)
  }
  const vase = matte(0x977752, { roughness: .4 })
  oval(cabinet, vase, -.76, 1.96, .045, .14, .164, .123)
  cylinder(cabinet, gold, -.76, 2.085, .045, .067, .084, .085)
  const twig = matte(0x514536)
  const seed = matte(0xa79a71)
  const rng = random(887)
  for (let i = 0; i < 12; i++) {
    const x = -.76 + (rng() - .5) * .71
    const y = 2.39 + rng() * .39
    const z = .045 + (rng() - .5) * .42
    const mx = (x - .76) * .5
    line(cabinet, twig, [[-.76, 2.07, .045], [mx, (y + 2.07) * .5, z * .7], [x, y, z]], .006)
    for (const s of [-1, 1]) {
      const tip = x + s * (.047 + rng() * .06)
      line(cabinet, twig, [[mx, 2.24, z * .74], [tip, y - .055, z + s * .036]], .003)
      oval(cabinet, seed, tip, y - .055, z + s * .036, .016, .009, .011)
    }
  }
  for (const [x, h] of [[-.28, .32], [.06, .54], [.39, .67], [.73, .42]]) {
    cylinder(cabinet, black, x, 1.863, .12, .056, .076, .038)
    cylinder(cabinet, black, x, 1.904, .12, .037, .046, .074)
    cylinder(cabinet, matte(0x27272a), x, 1.94 + h * .5, .12, .012, .022, h)
    cylinder(cabinet, matte(0x32271d), x, 1.949 + h, .12, .003, .003, .018, 8)
  }
  return cabinet
}

function wallClock(room) {
  const clock = group(room, 2.43, 2.61, -3.36)
  cylinder(clock, darkWood, 0, 0, 0, .29, .29, .052).rotation.x = Math.PI / 2
  cylinder(clock, gold, 0, 0, .031, .258, .258, .015).rotation.x = Math.PI / 2
  cylinder(clock, ivory, 0, 0, .041, .231, .231, .012).rotation.x = Math.PI / 2
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6
    box(clock, wood, Math.sin(angle) * .208, Math.cos(angle) * .208, .05, .011, .034, .011).rotation.z = -angle
  }
  box(clock, black, -.043, .03, .053, .12, .012, .009).rotation.z = -.62
  box(clock, black, .053, .047, .054, .16, .009, .009).rotation.z = .73
  oval(clock, black, 0, 0, .057, .017, .017, .009)
  return clock
}

function lamp(room) {
  const lamp = group(room, -3.01, 0, -1.78)
  cylinder(lamp, darkWood, 0, .027, 0, .21, .24, .054)
  cylinder(lamp, gold, 0, .89, 0, .021, .033, 1.73)
  cylinder(lamp, gold, 0, 1.63, 0, .05, .044, .13)
  const shade = matte(0xe8cb96, { side: T.DoubleSide, emissive: 0xd29c54, emissiveIntensity: .27 })
  mesh(lamp, new T.CylinderGeometry(.20, .34, .366, 40, 1, true), shade, 0, 1.83, 0)
  for (const [y, r] of [[1.647, .34], [2.013, .20]]) torus(lamp, gold, 0, y, 0, r, .01).rotation.x = Math.PI / 2
  const light = new T.PointLight(0xffc485, 7.5, 5.2, 2)
  light.position.set(0, 1.69, .055)
  lamp.add(light)
}

function coffeeTable(room) {
  const table = group(room, .04, 0, 1.33)
  const edge = cylinder(table, darkWood, 0, .434, 0, 1, .976, .077, 64)
  edge.scale.set(1.25, 1, .52)
  const top = cylinder(table, wood, 0, .476, 0, 1, 1, .036, 64)
  top.scale.set(1.25, 1, .52)
  const lip = torus(table, gold, 0, .475, 0, 1, .009)
  lip.rotation.x = Math.PI / 2
  lip.scale.set(1.245, .520, 1)
  for (const [x, z] of [[-.82, -.25], [.82, -.25], [-.82, .25], [.82, .25]]) {
    const leg = cylinder(table, darkWood, x, .222, z, .061, .041, .43)
    leg.rotation.z = x * .13
    leg.rotation.x = z * .2
  }
  const tray = cylinder(table, gold, .24, .5, .08, .268, .25, .017)
  tray.scale.z = .64
  const book = group(table, -.62, .501, .092)
  book.rotation.y = -.26
  box(book, matte(0x65443a), 0, .019, 0, .309, .032, .221, .009)
  box(book, ivory, .01, .02, 0, .29, .024, .207, .005)
  box(book, matte(0x83594a), 0, .043, 0, .309, .013, .221, .005)
  box(book, gold, .012, .051, .015, .151, .002, .014, .001)
  cylinder(table, matte(0xb29075), .80, .521, .053, .084, .078, .045)
  cylinder(table, ivory, .80, .54, .053, .071, .071, .008)
  cylinder(table, black, .80, .551, .053, .004, .004, .015, 7)
  const cups = [cup(room, 0xe9dfc8), cup(room, 0x829176)]
  return { cups }
}

function backWall(room) {
  const plaster = matte(0xb49a7b)
  const rightWall = matte(0xac8f72)
  box(room, plaster, -4.166, 1.65, -3.494, .993, 3.3, .23)
  box(room, plaster, 1.488, 1.65, -3.494, 6.329, 3.3, .23)
  box(room, plaster, -2.66, 2.92, -3.494, 2.0, .76, .23)
  box(room, rightWall, 4.64, 1.65, -1.33, .22, 3.3, 4.33)
  box(room, matte(0xa68a6d), -4.69, 1.65, -1.33, .22, 3.3, 4.33).castShadow = false
  box(room, matte(0xd2b792), 0, 3.33, -.83, 9.39, .095, 5.35).castShadow = false
  for (const [y, height, depth] of [[3.17, .11, .11], [3.09, .04, .058], [.064, .128, .068]]) {
    const base = y < 1
    const pieces = base ? [[-4.15, .99], [1.49, 6.32]] : [[0, 9.31]]
    for (const [x, width] of pieces) box(room, cream, x, y, -3.37 + depth / 2, width, height, depth, .012)
    box(room, cream, 4.517 - depth / 2, y, -1.34, depth, height, 4.30, .012)
    box(room, cream, -4.58 + depth / 2, y, -1.34, depth, height, 4.30, .012)
  }
  box(room, ivory, -1.32, 1.39, -3.367, .092, .133, .018, .004)
  box(room, shadowCream, -1.32, 1.403, -3.353, .019, .054, .01, .002)
  painting(room, -.42, 1.96, -3.36, .78, .99)
  const cross = group(room, -3.97, 1.95, -3.36)
  box(cross, darkWood, 0, 0, 0, .18, .59, .036, .009)
  box(cross, darkWood, 0, .065, 0, .49, .171, .036, .009)
  for (const [x, y, turn] of [[0, .13, .4], [0, -.05, 2.5], [.103, .065, 1.8], [-.103, .065, -1.8]]) {
    oval(cross, gold, x, y, .026, .061, .10, .012).rotation.z = turn
  }
  const sidePictures = group(room, 4.514, 0, -1.03)
  sidePictures.rotation.y = -Math.PI / 2
  painting(sidePictures, .36, 1.91, 0, .61, .76)
  painting(sidePictures, -.49, 1.84, 0, .42, .54)
  const dome = group(room, -.18, 3.15, -1.13)
  cylinder(dome, darkWood, 0, .105, 0, .285, .275, .065)
  oval(dome, matte(0xe9d6ae, { emissive: 0x927144, emissiveIntensity: .23 }), 0, .062, 0, .249, .139, .249)
  cylinder(dome, gold, 0, -.075, 0, .011, .026, .06)
}

export function buildRoom(scene) {
  const room = group(scene)
  const floor = mesh(room, new T.PlaneGeometry(9.5, 7.16), matte(0xffffff, { map: floorTexture() }), 0, 0, -.04)
  floor.rotation.x = -Math.PI / 2
  floor.castShadow = false
  const rug = mesh(room, new T.PlaneGeometry(5.56, 3.62), matte(0xffffff, { map: rugTexture() }), -.15, .009, .2)
  rug.rotation.x = -Math.PI / 2
  rug.castShadow = false
  backWall(room)
  opening(room)
  const pillow = couch(room)
  lamp(room)
  cabinet(room)
  wallClock(room)
  const { cups } = coffeeTable(room)
  scene.add(new T.HemisphereLight(0xf9e4cc, 0x8a6d5d, 2.12))
  const key = new T.DirectionalLight(0xffdfb4, 2.5)
  key.position.set(-3.9, 6.8, 5.5)
  key.target.position.set(.1, .65, -.95)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -5.6, right: 5.6, top: 5.1, bottom: -5.1, near: .5, far: 17 })
  key.shadow.bias = -.00025
  key.shadow.normalBias = .018
  key.shadow.radius = 3
  scene.add(key, key.target)
  const window = new T.PointLight(0xc4e7ff, 19, 6.0, 2)
  window.position.set(-2.5, 2.16, -3.14)
  scene.add(window)
  const fill = new T.DirectionalLight(0xffa675, .43)
  fill.position.set(3.2, 4.0, 2)
  scene.add(fill)
  return { cups, pillow }
}
