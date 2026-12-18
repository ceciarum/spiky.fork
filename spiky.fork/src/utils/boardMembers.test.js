import test from 'node:test'
import assert from 'node:assert/strict'
import { groupBoardMembers, parseBoardMembers, resolveMemberPhoto } from './boardMembers.js'

test('separates representatives on About and preserves the first five named rows on Home', () => {
  const members = [
    'Presidenta', 'Representante de Civil', 'Vicepresidenta', 'Secretario', 'Sub-Secretaria',
    'Tesorero', 'Consejero Estudiantil', 'Auditora', 'Relacionista Público 1', 'PR 2',
    'Social Media Manager', 'Representante de Mecánica',
  ].map((position, i) => ({ position, name: String(i) }))
  members.unshift({ position: 'Representante de Química', name: '' })

  const [home] = groupBoardMembers(members, false)
  assert.deepEqual(home.featured.map(m => m.name), ['0', '1', '2', '3', '4'])
  const [board, reps] = groupBoardMembers(members, true)
  assert.deepEqual(board.featured.map(m => m.name), ['0', '2', '3', '4', '5'])
  assert.deepEqual(board.compact.map(m => m.name), ['6', '7', '8', '9', '10'])
  assert.deepEqual(reps.compact.map(m => m.name), ['1', '11'])
  assert.equal(reps.pending[0].position, 'Representante de Química')
  assert.equal(reps.pending[0].color, reps.compact[0].color)
  assert.equal(reps.compact[0].color, reps.compact[1].color)
  assert.equal(board.compact[2].color, board.compact[3].color)
  const colors = [...board.featured, ...board.compact, ...reps.compact].map(m => m.color)
  assert.ok(colors.every(Boolean))
  assert.equal(new Set(colors).size, 10)
})

test('reads BOM, accents, blank lines, reordered headers, and empty photos', () => {
  const members = parseBoardMembers('\uFEFFname,degree,photo,position\r\nAna Pérez,Ingeniería,,Secretaría\r\n\r\n')
  assert.deepEqual(members, [{ position: 'Secretaría', name: 'Ana Pérez', degree: 'Ingeniería', photo: '' }])
})
test('reads quoted commas, line breaks, and escaped quotes', () => {
  const members = parseBoardMembers('position,name,degree,photo\nPresidencia,"Ana ""Anita"" Pérez","Ingeniería Civil,\nquinto año",images/ana.jpg')
  assert.equal(members[0].name, 'Ana "Anita" Pérez')
  assert.equal(members[0].degree, 'Ingeniería Civil,\nquinto año')
})
test('handles an empty roster and preserves row order', () => {
  assert.deepEqual(parseBoardMembers('position,name,degree,photo\n'), [])
  const rows = parseBoardMembers('position,name,degree,photo\nTesorería,Ana,Civil,\nPresidencia,Luis,Mecánica,')
  assert.deepEqual(rows.map((row) => row.name), ['Ana', 'Luis'])
})
test('keeps named members and pending roles when trailing fields are missing', () => {
  const rows = parseBoardMembers([
    'position,name,degree,photo',
    'Presidencia,Ana,Civil,',
    'Consejero Estudiantil,',
    'Auditora',
    'Relacionista Público 1,,,',
    'Secretaría,Luz',
    'Tesorería,Luis,Mecánica',
  ].join('\r\n'))
  assert.deepEqual(rows.map(row => row.name), ['Ana', '', '', '', 'Luz', 'Luis'])
  assert.deepEqual(rows[1], { position: 'Consejero Estudiantil', name: '', degree: '', photo: '' })
  assert.equal(rows[5].degree, 'Mecánica')
  assert.ok(rows.every(row => row.photo === ''))
})
test('rejects missing headers, extra columns, and malformed quotation', () => {
  for (const source of [
    '<html>Not found</html>',
    'position,name,degree,photo\nPresidencia,Ana,Civil,extra,photo.jpg',
    'position,name,degree,photo\nPresidencia,"Ana,Civil,',
    'position,name,degree,photo\nPresidencia,"Ana"extra,Civil,',
  ]) assert.throws(() => parseBoardMembers(source))
})
test('resolves photos under a deployment base and rejects non-web URLs', () => {
  const base = 'https://example.com/chapter/'
  assert.equal(resolveMemberPhoto('images/ana.jpg', base), `${base}images/ana.jpg`)
  assert.equal(resolveMemberPhoto('https://cdn.example.com/ana.jpg', base), 'https://cdn.example.com/ana.jpg')
  assert.equal(resolveMemberPhoto('', base), '')
  assert.equal(resolveMemberPhoto('javascript:alert(1)', base), '')
  assert.equal(resolveMemberPhoto('file:///C:/photo.jpg', base), '')
})
