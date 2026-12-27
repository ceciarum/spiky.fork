import { parseBoardMembers, parseCsvRows } from './boardMembers.js'

const months = 'ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC'.split(' ')
const englishMonths = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
const pad = n => String(n).padStart(2, '0')

export function displayDate(iso, language = 'es') {
  if (!iso) return '—'
  const [year, month, day] = iso.split('-')
  const labels = language === 'en' ? englishMonths : months
  return [day, labels[Number(month) - 1], year].join(' ')
}

export function isoDate(value) {
  const [day, month, year] = value.toUpperCase().split(/\s+/)
  const iso = `${year}-${pad(months.indexOf(month) + 1)}-${pad(day)}`
  const date = new Date(iso + 'T00:00:00Z')
  if (isNaN(date) || date.toISOString().slice(0, 10) !== iso) throw new Error('Fecha inválida')
  return iso
}

export function parseContent(kind, text) {
  if (kind === 'boardMembers') {
    return parseBoardMembers(text).map((item, index) => ({
      ...item, id: 'member-' + (index + 1), sortOrder: index + 1,
    }))
  }
  const rows = parseCsvRows(text, ['id','category','date','title','excerpt','location','featured','instagramurl'])
  return rows.map(({ instagramurl, featured, date, ...item }, index) => ({
    ...item, instagramUrl: instagramurl, featured: featured.toLowerCase() === 'true',
    date: isoDate(date), sortOrder: index + 1,
  }))
}

export function byOrder(a, b) {
  return a.sortOrder - b.sortOrder || a.id.localeCompare(b.id, 'en')
}

export async function loadCsv(kind, url, signal) {
  const file = kind === 'boardMembers' ? 'directive-board.csv' : 'announcements.csv'
  const response = await fetch(url || import.meta.env.BASE_URL + 'data/' + file, { signal, cache: 'no-cache' })
  if (!response.ok) throw new Error('No se pudo leer ' + file)
  return parseContent(kind, await response.text())
}

// Enable after importing and checking both collections. Never repopulate a cleared
// Firestore collection from CSV on a read failure or after the last item is withdrawn.
export const emulated = import.meta.env?.DEV && import.meta.env.MODE === 'emulators'
export const useFirestore = emulated || import.meta.env?.VITE_CONTENT_SOURCE === 'firestore'

export async function loadPublic(kind, csvUrl, signal) {
  if (csvUrl || !useFirestore) return loadCsv(kind, csvUrl, signal)
  const { readItems } = await import('../services/firebase.js')
  return readItems(kind)
}
