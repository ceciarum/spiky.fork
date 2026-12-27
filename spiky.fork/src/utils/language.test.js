import assert from 'node:assert/strict'
import test from 'node:test'
import { en, es } from '../i18n/messages.js'
import { localizeAnnouncement, localizeMember } from '../i18n/content.js'

test('both languages cover the same interface, including goals and calendar', () => {
  const shape = value => typeof value === 'object'
    ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]))
    : typeof value
  assert.deepEqual(shape(es), shape(en))
  assert.equal(en.count(1), 'Showing 1 official announcement')
  assert.equal(es.count(2), 'Mostrando 2 anuncios oficiales')
})

test('member translations keep identity, role color and photo unchanged', () => {
  const member = Object.freeze({
    name: 'Ana Pérez', position: 'Representante de Ingeniería de Computadoras',
    degree: 'Bachillerato en Ingeniería Eléctrica', color: '#086782', photo: 'images/ana.jpg',
  })
  assert.deepEqual(localizeMember(member, 'en'), {
    ...member, position: 'Computer Engineering Representative', degree: 'Bachelor’s in Electrical Engineering',
  })
  assert.deepEqual(localizeMember(member, 'es'), member)
  assert.equal(localizeMember({ position: 'Relacionista Público 2' }, 'en').position, 'Public Relations Officer 2')
  assert.equal(localizeMember({ position: 'Enlace || Liaison' }, 'en').position, 'Liaison')
})

test('announcement fields switch together and calendar dates keep their ISO value', () => {
  const post = Object.freeze({
    date: '2026-12-12', title: 'Taller || Workshop', excerpt: 'Ven al taller || Join the workshop',
    category: 'Eventos', location: 'S-113 · 5:30 p. m.',
  })
  assert.deepEqual(localizeAnnouncement(post, 'en'), {
    date: '12 DEC 2026', isoDate: post.date, title: 'Workshop', excerpt: 'Join the workshop',
    category: 'Events', location: 'S-113 · 5:30 PM',
  })
  const spanish = localizeAnnouncement(post, 'es')
  assert.equal(spanish.date, '12 DIC 2026')
  assert.equal(spanish.excerpt, 'Ven al taller')
  assert.equal(spanish.title, 'Taller')
  assert.equal(localizeAnnouncement({ ...post, title: 'CECIA' }, 'en').title, 'CECIA')
})
