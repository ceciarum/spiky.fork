// Supports UTF-8 BOMs, CRLF, quoted commas/newlines, and escaped quotes.
export function parseCsvRows(source, required) {
  const text = source.replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  let closedQuote = false

  function finishField() {
    row.push(field.trim())
    field = ''
    closedQuote = false
  }
  function finishRow() {
    finishField()
    if (row.some(Boolean)) rows.push(row)
    row = []
  }

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          quoted = false
          closedQuote = true
        }
      } else field += char
    } else if (char === ',') {
      finishField()
    } else if (char === '\n' || char === '\r') {
      finishRow()
      if (char === '\r' && text[i + 1] === '\n') i += 1
    } else if (char === '"' && field === '' && !closedQuote) {
      quoted = true
    } else if (char === '"' || (closedQuote && char.trim())) {
      throw new Error('Invalid CSV quotation.')
    } else if (!closedQuote) field += char
  }
  if (quoted) throw new Error('Unclosed CSV quotation.')
  finishRow()

  const headers = rows.shift()?.map((header) => header.toLowerCase()) ?? []
  if (new Set(headers).size !== headers.length || required.some((key) => !headers.includes(key))) {
    throw new Error(`CSV must include ${required.join(', ')}.`)
  }
  // A role may be entered before the member's details are available.
  const columns = required.map(key => [key, headers.indexOf(key)])
  return rows.map((values, index) => {
    if (values.length > headers.length) throw new Error(`Too many columns in record ${index + 2}.`)
    return Object.fromEntries(columns.map(([key, column]) => [key, values[column] ?? '']))
  })
}

export function parseBoardMembers(source) {
  return parseCsvRows(source, ['position', 'name', 'degree', 'photo'])
    .filter(member => member.position || member.name)
}

const positionColors = [
  [/^president[ae]\b/, '#206444'],
  [/^vicepresident[ae]\b/, '#1d56af'],
  [/^secretari[oa]\b/, '#7735a5'],
  [/^sub[- ]?secretari[oa]\b/, '#a52865'],
  [/^tesorer[oa]\b/, '#925600'],
  [/^consejer[oa]\b/, '#007161'],
  [/^auditora?\b/, '#ac3039'],
  [/^(relacionistas? public[oa]s?|relaciones publicas|public relations|prs?)\b/, '#ae430e'],
  [/^social media manager\b/, '#4b42a8'],
]

export function groupBoardMembers(members, directory) {
  const featuredCount = 5
  const board = { id: 'board', featured: [], compact: [], pending: [] }
  const representatives = { id: 'representatives', featured: [], compact: [], pending: [] }

  for (const member of members) {
    if (!directory && board.featured.length === featuredCount) break
    if (!directory && !member.name) continue

    const role = member.position.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const isRepresentative = /^(representantes?|representatives?)\b/.test(role)
    const group = directory && isRepresentative ? representatives : board
    const color = isRepresentative ? '#086782' : positionColors.find(([pattern]) => pattern.test(role))?.[1]
    const entry = { ...member, color }
    if (!member.name) group.pending.push(entry)
    else if (group === board && board.featured.length < featuredCount) board.featured.push(entry)
    else group.compact.push(entry)
  }

  return [board, representatives].filter(group =>
    group.featured.length || group.compact.length || group.pending.length
  )
}

export function resolveMemberPhoto(photo, baseUrl) {
  if (!photo) return ''
  try {
    const url = new URL(photo, baseUrl)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}
