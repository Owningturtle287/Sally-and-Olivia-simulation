import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'

const publicFolder = new URL('./public/', import.meta.url)
const workerURL = new URL('./src/service-worker.js', import.meta.url)

export default defineConfig({
  base: './',
  plugins: [{
    name: 'simulation-offline-shell',
    apply: 'build',
    writeBundle(options, output) {
      const worker = readFileSync(workerURL, 'utf8')
      const publicFiles = readdirSync(publicFolder).sort()
      const paths = ['./', ...Object.keys(output).sort(), ...publicFiles]
      const hash = createHash('sha256').update(worker)
      for (const path of paths.slice(1)) {
        const file = output[path]
        hash.update(path).update(file ? file.type === 'chunk' ? file.code : file.source : readFileSync(new URL(path, publicFolder)))
      }
      const cacheName = hash.digest('hex').slice(0, 16)
      const source = `self.APP_SHELL = ${JSON.stringify({ cacheName, paths })};\n${worker}`
      const directory = options.dir
      if (!directory) throw new Error('The offline shell requires a build output directory.')
      writeFileSync(`${directory}/sw.js`, source)
    },
  }],
})
