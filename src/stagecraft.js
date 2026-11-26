import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const sphere = new T.SphereGeometry(1, 30, 20)
const boxes = new Map()

export function matte(color, properties = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.87, ...properties })
}

export function mesh(parent, geometry, material, x, y, z) {
  const object = new T.Mesh(geometry, material)
  object.position.set(x, y, z)
  object.castShadow = true
  object.receiveShadow = true
  parent.add(object)
  return object
}

export function group(parent, x = 0, y = 0, z = 0) {
  const object = new T.Group()
  object.position.set(x, y, z)
  parent.add(object)
  return object
}

export function box(parent, material, x, y, z, width, height, depth, radius = 0) {
  const key = [width, height, depth, radius].join(',')
  if (!boxes.has(key)) {
    boxes.set(key, radius
      ? new RoundedBoxGeometry(width, height, depth, 3, Math.min(radius, width / 2, height / 2, depth / 2))
      : new T.BoxGeometry(width, height, depth))
  }
  return mesh(parent, boxes.get(key), material, x, y, z)
}

export function oval(parent, material, x, y, z, width, height, depth) {
  const object = mesh(parent, sphere, material, x, y, z)
  object.scale.set(width, height, depth)
  return object
}

export function cylinder(parent, material, x, y, z, top, bottom, height, segments = 28) {
  return mesh(parent, new T.CylinderGeometry(top, bottom, height, segments), material, x, y, z)
}

export function torus(parent, material, x, y, z, radius, tube, arc = Math.PI * 2) {
  return mesh(parent, new T.TorusGeometry(radius, tube, 8, 32, arc), material, x, y, z)
}

export function line(parent, material, points, radius = .01) {
  const path = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)))
  return mesh(parent, new T.TubeGeometry(path, Math.max(10, points.length * 4), radius, 7, false), material, 0, 0, 0)
}

export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function textile(background, thread, pattern = 'linen') {
  const texture = canvasTexture(128, 128, (ctx, width, height) => {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)
    if (pattern === 'check') {
      for (let i = 0; i < width; i += 32) {
        ctx.fillStyle = '#654338a0'
        ctx.fillRect(i, 0, 16, height)
        ctx.fillRect(0, i, width, 16)
      }
    }
    const rng = random(27)
    for (let i = 0; i < width; i += 2) {
      ctx.strokeStyle = thread
      ctx.globalAlpha = .1 + rng() * .27
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, height)
      ctx.stroke()
      if (pattern !== 'knit' || i % 4 === 0) {
        ctx.beginPath()
        ctx.moveTo(0, i)
        ctx.lineTo(width, i)
        ctx.stroke()
      }
    }
  })
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  return texture
}

export function cup(parent, color) {
  const ceramic = matte(color, { roughness: .47 })
  const item = group(parent)
  const profile = [[0, 0], [.068, 0], [.078, .014], [.086, .159], [.082, .17], [.075, .165], [.071, .026], [0, .026]]
  mesh(item, new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), 36), ceramic, 0, 0, 0)
  torus(item, ceramic, .079, .094, 0, .046, .009).scale.set(.82, 1, 1)
  cylinder(item, matte(0x674332), 0, .144, 0, .0755, .0755, .002)
  return item
}
