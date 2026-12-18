export function getJoinFormUrl(value = import.meta.env.VITE_JOIN_FORM_URL) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return ''
    if (url.hostname === 'docs.google.com' && url.pathname.startsWith('/forms/')) return url.href
    if (url.hostname === 'forms.gle' && url.pathname.length > 1) return url.href
  } catch {
    // The application link is optional until recruitment opens.
  }
  return ''
}
