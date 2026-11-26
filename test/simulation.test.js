import assert from 'node:assert/strict'
import { test } from 'node:test'
import { advancePlayback, sampleScene, scenes } from '../src/simulation.js'

test('every scene can be scrubbed deterministically and finishes on the sofa', () => {
  for (const [index, scene] of scenes.entries()) {
    const first = sampleScene(index, 0)
    for (let time = 0; time <= scene.duration; time += .125) {
      const sample = sampleScene(index, time)
      assert.deepEqual(sample, sampleScene(index, time))
      for (const { state } of sample.people) {
        for (const key of ['x', 'z', 'yaw', 'phase', 'seat', 'walk', 'smile']) {
          assert.ok(Number.isFinite(state[key]), `${scene.title}: ${key} at ${time}`)
        }
        assert.ok(state.seat >= 0 && state.seat <= 1)
        assert.ok(state.walk >= 0 && state.walk <= 1)
      }
    }
    const last = sampleScene(index, scene.duration)
    last.people.forEach(({ state }, person) => {
      assert.equal(state.x, first.people[person].state.x)
      assert.equal(state.z, first.people[person].state.z)
      assert.equal(state.seat, 1)
      assert.ok(!state.cup)
    })
  }
})

test('each mug follows its actor after pickup and is returned to the table', () => {
  const statesAt = time => sampleScene(2, time).people.map(({ state }) => state)
  assert.deepEqual(statesAt(0).map(s => s.cup), [false, false])
  assert.deepEqual(statesAt(5.7).map(s => s.cup), [true, false])
  assert.deepEqual(statesAt(13).map(s => s.cup), [true, true])
  assert.ok(statesAt(13).every(s => s.seat === 1))
  assert.deepEqual(statesAt(21).map(s => s.cup), [false, false])
})

test('dialogue cues animate only the current speaker', () => {
  const { dialogue, people } = sampleScene(1, 7)
  assert.equal(dialogue.speaker, 'Olivia')
  assert.deepEqual(people.map(p => p.speaking), [false, true])
  assert.equal(sampleScene(1, 12.5).dialogue, undefined)
})

test('playback applies speed, stops or rolls over at the end, and honors pause', () => {
  const playing = { index: 4, elapsed: 14, playing: true, speed: 1.5, autoplay: true }
  assert.deepEqual(advancePlayback(playing, 2), { ...playing, index: 0, elapsed: 2 })
  assert.deepEqual(advancePlayback({ ...playing, autoplay: false }, 2), { ...playing, elapsed: 15, playing: false, autoplay: false })
  const paused = { ...playing, playing: false }
  assert.equal(advancePlayback(paused, 10), paused)
})
