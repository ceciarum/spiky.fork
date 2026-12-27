import { test } from 'node:test'
import assert from 'node:assert/strict'
import { displayDate, isoDate, parseContent, byOrder } from './content.js'

test('announcement dates round-trip without time zone conversion', () => {
  assert.equal(isoDate('2 DIC 2026'), '2026-12-02')
  assert.equal(displayDate('2026-12-02'), '02 DIC 2026')
  assert.throws(() => isoDate('29 FEB 2026'))
})

test('CSV import preserves the original photo strings, blank names and ordering', () => {
  const items = parseContent('boardMembers', 'position,name,degree,photo\nPresidenta,Ana,Civil,images/a.jpg\nPR,,,')
  assert.equal(items[0].photo, 'images/a.jpg')
  assert.equal(items[1].name, '')
  assert.deepEqual(items.reverse().sort(byOrder).map(item => item.position), ['Presidenta', 'PR'])
})

test('announcement import preserves pins, comma quoting and Instagram URLs', () => {
  const [post] = parseContent('announcements', 'id,category,date,title,excerpt,location,featured,instagramUrl\n1,Taller,23 DIC 2026,"Hola, RUM",Texto,,true,https://www.instagram.com/p/post/')
  assert.equal(post.title, 'Hola, RUM')
  assert.equal(post.featured, true)
  assert.equal(post.instagramUrl, 'https://www.instagram.com/p/post/')
})
