import { collection, doc, getDoc, runTransaction } from 'firebase/firestore/lite'
import { firebaseClient, readItems } from './firebase.js'
import { loadCsv } from '../utils/content.js'

export const kinds = ['boardMembers', 'announcements']
const drafts = kind => `drafts/${kind}/items`

export async function isAdmin(uid) {
  const { db } = await firebaseClient()
  return (await getDoc(doc(db, 'admins', uid))).data()?.approved === true
}

export async function loadSection(kind) {
  const [published, privateItems] = await Promise.all([readItems(kind), readItems(drafts(kind))])
  return { published, drafts: privateItems }
}

export async function importAvailable() {
  const { db } = await firebaseClient()
  return !(await getDoc(doc(db, 'settings', 'csvImport'))).exists()
}

export async function importCsv() {
  const { db } = await firebaseClient()
  const marker = doc(db, 'settings', 'csvImport')
  const rows = []
  for (const kind of kinds) {
    const section = await loadSection(kind)
    if (section.published.length || section.drafts.length) throw new Error('not-empty')
    const records = await loadCsv(kind)
    if (new Set(records.map(item => item.id)).size !== records.length) throw new Error('duplicate-id')
    for (const { id, ...fields } of records) {
      if (!/^[\w-]+$/.test(id)) throw new Error('invalid-id')
      rows.push([doc(db, kind, id), fields])
    }
  }
  await runTransaction(db, async tx => {
    if ((await tx.get(marker)).exists()) throw new Error('not-empty')
    for (const [ref] of rows) {
      if ((await tx.get(ref)).exists()) throw new Error('not-empty')
    }
    for (const [ref, fields] of rows) tx.set(ref, fields)
    tx.set(marker, { complete: true })
  })
}

// Compare both copies inside the transaction so another officer's edits cannot
// be silently overwritten, even when Firestore retries the transaction.
function unchanged(snapshot, original) {
  if (!snapshot.exists()) return !original
  if (!original) return false
  const { id, ...fields } = original
  const stored = snapshot.data()
  return Object.keys(fields).length === Object.keys(stored).length &&
    Object.entries(fields).every(([key, value]) => stored[key] === value)
}

export async function saveItem(kind, item, section, action) {
  const { db } = await firebaseClient()
  const { id, ...fields } = item
  const live = id ? doc(db, kind, id) : doc(collection(db, kind))
  const draft = doc(db, drafts(kind), live.id)
  const original = section.published.find(entry => entry.id === id)
  const previous = section.drafts.find(entry => entry.id === id)
  await runTransaction(db, async tx => {
    if (!unchanged(await tx.get(live), original) || !unchanged(await tx.get(draft), previous)) {
      throw new Error('conflict')
    }
    switch (action) {
      case 'publish':
        tx.set(live, fields)
        if (previous) tx.delete(draft)
        break
      case 'draft':
        tx.set(draft, fields)
        break
      case 'withdraw':
        if (!previous) tx.set(draft, fields)
        tx.delete(live)
        break
      case 'discard':
        tx.delete(draft)
        break
      default: throw new Error('invalid-action')
    }
  })
  return live.id
}
