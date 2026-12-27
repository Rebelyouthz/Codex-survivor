/** A shorter reload is good. A shorter stun on the target isn't. */
export function compareMetric(text: string) {
  const clean = text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const lower = /cooldown|s reload|reload time|recovery time|s recovery|interval|delay|s per volley|s per attack|damage taken|cost/i.test(text)
  return clean.replace(/([−+-]?)(\d+(?:\.\d+)?)(%| s)? → ([−+-]?)(\d+(?:\.\d+)?)/g,
    (_, prefix, old, unit = '', sign, next) => {
      const was = Number(old) * (/[−-]/.test(prefix) ? -1 : 1)
      const now = Number(next) * (/[−-]/.test(sign || prefix) ? -1 : 1)
      const tone = was === now ? 'same' : (now < was) === lower ? 'better' : 'worse'
      return prefix + old + unit + ' <b class="' + tone + '">→ ' + sign + next + '</b>'
    })
}
