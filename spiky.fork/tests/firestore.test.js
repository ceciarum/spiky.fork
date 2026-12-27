import { test, before, after } from 'node:test'
import { readFile } from 'node:fs/promises'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import { parseContent } from '../src/utils/content.js'

let env, visitor, officer, student
const member = { name: 'Ana', position: 'Presidenta', degree: 'Civil', photo: 'images/ana.jpg', sortOrder: 1 }
const draft = 'drafts/boardMembers/items/ana'
const path = 'boardMembers/ana'
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-cecia-tests',
    firestore: { rules: await readFile('firestore.rules', 'utf8') },
  })
  visitor = env.unauthenticatedContext().firestore()
  student = env.authenticatedContext('student').firestore()
  officer = env.authenticatedContext('officer').firestore()
  await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'admins/officer'), { approved: true }))
  await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'admins/student'), { approved: false }))
})
after(() => env?.cleanup())

test('only own membership can be read, no client can grant access', async () => {
  await assertSucceeds(getDoc(doc(student, 'admins/student')))
  await assertFails(getDoc(doc(student, 'admins/officer')))
  await assertFails(getDocs(collection(officer, 'admins')))
  for (const db of [visitor, student, officer]) {
    await assertFails(setDoc(doc(db, 'admins/student'), { approved: true }))
  }
})

test('public content is readable, private drafts and writes require approval', async () => {
  await assertSucceeds(setDoc(doc(officer, draft), member))
  await assertSucceeds(getDoc(doc(officer, draft)))
  for (const db of [visitor, student]) {
    await assertSucceeds(getDocs(collection(db, 'announcements')))
    await assertSucceeds(getDoc(doc(db, path)))
    await assertFails(getDoc(doc(db, draft)))
    await assertFails(getDocs(collection(db, 'drafts/announcements/items')))
    await assertFails(setDoc(doc(db, draft), member))
    await assertFails(setDoc(doc(db, path), member))
    await assertFails(deleteDoc(doc(db, path)))
  }
  const batch = writeBatch(officer)
  batch.set(doc(officer, path), member)
  batch.delete(doc(officer, draft))
  await assertSucceeds(batch.commit())
  await assertSucceeds(deleteDoc(doc(officer, path)))
})

test('bad fields, malformed links and unsupported paths are rejected', async () => {
  for (const change of [{ photo: 'javascript:bad' }, { photo: '//other.test/a' }, { name: 3 }, { sortOrder: 0 }, { position: '' }, { extra: true }]) {
    await assertFails(setDoc(doc(officer, path), { ...member, ...change }))
  }
  await assertFails(setDoc(doc(officer, 'private/other'), member))
  const post = { title: 'Anuncio', category: 'Noticias', location: '', date: '2026-12-15', featured: true, excerpt: '', sortOrder: 1, instagramUrl: 'https://evil.com/p/test' }
  await assertFails(setDoc(doc(officer, 'announcements/bad'), post))
})

test('both current CSV files can be imported atomically', async () => {
  const batch = writeBatch(officer)
  for (const [kind, file] of [['boardMembers', 'directive-board'], ['announcements', 'announcements']]) {
    for (const { id, ...fields } of parseContent(kind, await readFile('public/data/' + file + '.csv', 'utf8'))) {
      batch.set(doc(officer, kind, 'test-' + id), fields)
    }
  }
  await assertSucceeds(batch.commit())
})
