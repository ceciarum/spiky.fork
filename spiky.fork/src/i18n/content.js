import { displayDate } from '../utils/content.js'

// Editors can supply both versions in a single public text field: Español || English.
// An unrecognized single-language value is always shown rather than discarded.
function bilingual(value, language, translate = text => text) {
  const [es, en] = (value || '').split(/\s*\|\|\s*/, 2)
  if (en !== undefined) return (language === 'en' ? en : es) || es || en
  return translate(es)
}

const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
const programs = new Map([
  ['ingenieria electrica', 'Electrical Engineering'],
  ['ingenieria mecanica', 'Mechanical Engineering'],
  ['ingenieria industrial', 'Industrial Engineering'],
  ['ingenieria de computadoras', 'Computer Engineering'],
  ['ingenieria de software', 'Software Engineering'],
  ['ingenieria quimica', 'Chemical Engineering'],
  ['ingenieria civil', 'Civil Engineering'],
  ['agrimensura', 'Surveying'],
  ['agrimensura y topografia', 'Surveying and Topography'],
])

const roles = [
  [/^president[ae]$/, 'President'],
  [/^vice[ -]?president[ae]$/, 'Vice President'],
  [/^secretari[oa]$/, 'Secretary'],
  [/^sub[ -]?secretari[oa]$/, 'Deputy Secretary'],
  [/^tesorer[oa]$/, 'Treasurer'],
  [/^consejer[oa] estudiantil$/, 'Student Advisor'],
  [/^auditora?$/, 'Auditor'],
  [/^social media manager$/, 'Social Media Manager'],
]

function position(text, language) {
  const key = normalize(text)
  if (language === 'es') return key === 'social media manager' ? 'Gerente de redes sociales' : text
  const pr = key.match(/^(?:relacionista public[oa]|relaciones publicas|pr)( \d+)?$/)
  if (pr) return 'Public Relations Officer' + (pr[1] || '')
  const rep = key.match(/^representante(?: de (.+))?$/)
  if (rep) {
    const program = programs.get(rep[1])
    if (program) return program + ' Representative'
    if (!rep[1]) return 'Representative'
  }
  return roles.find(([pattern]) => pattern.test(key))?.[1] || text
}

function degree(text) {
  const key = normalize(text)
  const prefix = 'bachillerato en '
  if (key.startsWith(prefix)) {
    const program = programs.get(key.slice(prefix.length))
    return program ? 'Bachelor’s in ' + program : text
  }
  return programs.get(key) || text
}

export function localizeMember(item, language) {
  return {
    ...item,
    position: bilingual(item.position, language, text => position(text, language)),
    degree: bilingual(item.degree, language, language === 'en' ? degree : undefined),
  }
}

const categories = new Map([
  ['eventos', 'Events'], ['evento', 'Event'], ['anuncios', 'Announcements'], ['anuncio', 'Announcement'],
  ['noticias', 'News'], ['taller', 'Workshop'], ['talleres', 'Workshops'], ['charlas', 'Talks'],
  ['charla', 'Talk'], ['reunion', 'Meeting'], ['reuniones', 'Meetings'], ['actividades', 'Activities'],
  ['actividad', 'Activity'], ['reclutamiento', 'Recruitment'], ['oportunidades', 'Opportunities'],
])

// Match only the original CSV placeholder. Real posts always retain their own copy.
const sampleExcerpt = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'

export function localizeAnnouncement(item, language) {
  const english = language === 'en'
  return {
    ...item,
    isoDate: item.date,
    date: displayDate(item.date, language),
    category: bilingual(item.category, language, text => english ? categories.get(normalize(text)) || text : text),
    title: bilingual(item.title, language, text => !english && text === 'Sample Text' ? 'Texto de ejemplo' : text),
    excerpt: item.title === 'Sample Text' && item.excerpt === sampleExcerpt
      ? (english ? 'This is a sample announcement.' : 'Este es un anuncio de ejemplo.')
      : bilingual(item.excerpt, language),
    location: bilingual(item.location, language, text => english
      ? text.replace(/\b([ap])\.\s*m\./gi, (_, hour) => hour.toUpperCase() + 'M')
      : text),
  }
}
