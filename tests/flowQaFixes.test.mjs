import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pieceSourceLabel } from '../src/features/puzzle/puzzleSummary.js'
import { purchaseSummaryCounts, recordFilterCounts } from '../src/features/records/recordFilters.js'

test('puzzle piece labels follow the source that added the piece', () => {
  assert.equal(pieceSourceLabel(1, [1], [1], [1]), '到站收集')
  assert.equal(pieceSourceLabel(3, [1], [3], []), '答題補收・未到訪')
  assert.equal(pieceSourceLabel(8, [1], [], [8]), '抽卡補收・未到訪')
  assert.equal(pieceSourceLabel(8, [1], undefined, undefined), '答題補收・未到訪')
})

test('purchase summary ignores card-draw rewards but the dialog filter still counts them', () => {
  const items = [{ source: 'reward', group: 'done' }, { source: 'gift', group: 'done' }, { source: 'print', group: 'unpaid' }]
  const summary = purchaseSummaryCounts(items)
  assert.equal(summary.done, 1)
  assert.equal(summary.unpaid, 1)
  assert.equal(recordFilterCounts(items).reward, 1)
  assert.equal(purchaseSummaryCounts([{ source: 'reward', group: 'done' }]).done, 0)
})

test('new visible copy exists in all four locales', () => {
  const read = path => readFileSync(new URL(`../src/i18n/${path}`, import.meta.url), 'utf8')
  const resources = read('resources.js'), ja = read('ja.js')
  for (const key of ['puzzlePage.copy.drawPiece', 'explorePage.prep.title', 'explorePage.prep.text', 'common.pageLoading']) {
    assert.equal(resources.split(`"${key}":`).length - 1, 3, key)
    assert.equal(ja.split(`"${key}":`).length - 1, 1, key)
  }
  assert.ok(!resources.includes('票根免登入'))
})

test('game guide opens once for new visitors and stays closed after finish or skip', async () => {
  const { createIntroState, introTransition, INTRO_STEP_COUNT } = await import('../src/features/intro/introModel.js')
  assert.equal(INTRO_STEP_COUNT, 4)
  const fresh = { ...createIntroState(), phase: 'closed' }
  const opened = introTransition(fresh, { type: 'openTutorial' })
  assert.equal(opened.phase, 'tutorial')
  assert.equal(opened.replay, false)
  let state = opened
  for (let i = 0; i < 5; i++) state = introTransition(state, { type: 'next' })
  assert.equal(state.step, INTRO_STEP_COUNT - 1)
  const done = introTransition(state, { type: 'finish' })
  assert.equal(done.record.onboardingDone, true)
  assert.equal(introTransition(done, { type: 'openTutorial' }), done)
  const skipped = introTransition(opened, { type: 'skip' })
  assert.equal(introTransition(skipped, { type: 'openTutorial' }).phase, 'closed')
  assert.equal(introTransition(done, { type: 'replayTutorial' }).phase, 'tutorial')
})
