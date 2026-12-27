import { rules } from './rules.js'

export const languages = Object.keys(rules)
export const limit = 100000
const diagnostic = /(?:\w*(?:error|exception)\b|fatal:|TS\d{4}|caused by:|failed:|panic:)/i

// Use Python's last frame, or the nearest application frame under a JS / JVM error.
function location(lines, index) {
  const before = lines.slice(0, index + 1).reverse()
  const after = lines.slice(index)
  const frames = []
  for (const line of after) {
    const file = line.match(
      /([^()\s"'<>]+?\.(?:[cm]?[jt]sx?|java|vue|go|rs|rb|php|py))(?::(\d+)(?::(\d+))?|\((\d+),(\d+)\))/i,
    )
    if (!file) continue
    const [, name, row, col, r, c] = file
    frames.push([name, row || r, col || c].filter(Boolean).join(':'))
  }
  for (const line of before) {
    const py = line.match(/File "([^"]+)", line (\d+)/)
    if (py) return py[1] + ':' + py[2]
  }
  return frames.find((x) => !x.includes('node_modules/')) || frames[0] || ''
}

export function analyze(raw, language = '') {
  if (raw.length > limit) throw new RangeError('Use at most 100,000 characters.')
  const lines = raw
    .replace(/\x1b\[[0-9;]*m/g, '')
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim().slice(0, 1200))
  if (!lines[0]) throw new Error('Paste an error or choose an example first.')
  const types = language ? [language] : languages
  if (language === 'React' || language === 'TypeScript' || language === 'Node.js')
    types.push('JavaScript')
  const indices = lines.map((_, i) => i).filter((i) => lines[i])
  // Prefer nested causes, final Python exceptions and compiler-specific signatures.
  const python = lines.some((line) => line.startsWith('Traceback ('))
  const priority = indices
    .filter(
      (i) =>
        /^(?:caused by|cause):/i.test(lines[i]) ||
        (python && /^\w*(?:Error|Exception):/.test(lines[i])),
    )
    .reverse()
  const order = [...new Set([...priority, ...indices])]
  function report(i, props) {
    return {
      language: language || props.detected || 'Unknown',
      line: lines[i],
      location: location(lines, i),
      ...props,
    }
  }
  for (const i of order) {
    const line = lines[i]
    const search =
      !language && /TS\d{4}|corresponding type declarations/.test(line)
        ? ['TypeScript', ...types]
        : types
    for (const detected of search) {
      for (const [pattern, title, reason, steps, code] of rules[detected] || []) {
        const match = line.match(pattern)
        if (!match) continue
        if (detected === 'JavaScript' && match[2] === 'map' && /cannot read /i.test(line)) {
          return report(i, {
            matched: true,
            detected,
            title: 'The list isn’t ready for map()',
            reason:
              'Your code calls map() on ' +
              match[1] +
              '. It needs an array, and the value is missing at this point.',
            steps: [
              'Inspect the list before the call. Check the actual shape of the response, including any nested fields.',
              'If data is still loading, show a loading state. If an empty list is expected, initialize it to an empty array.',
              'Handle unexpected values separately so a broken server response remains visible.',
            ],
            code: 'if (items == null) return "Loading…"\nif (!Array.isArray(items)) throw new TypeError("Expected a list")\nreturn items.map(item => item.name)',
          })
        }
        const format = (s) => s.replace(/\$(\d+)/g, (_, n) => match[n]?.slice(0, 100) ?? '')
        return report(i, {
          matched: true,
          detected,
          title: format(title),
          reason: format(reason),
          steps: steps.map(format),
          code,
        })
      }
    }
  }
  const index = indices.find((i) => diagnostic.test(lines[i])) ?? 0
  const name = lines[index].match(/\b(\w+(?:Error|Exception)|TS\d{4})\b/)?.[1]
  return report(index, {
    matched: false,
    title: name ? 'Unrecognized diagnostic: ' + name : 'No matching explanation yet',
    reason:
      'The local library couldn’t identify a specific cause. ' +
      (language
        ? 'Try Auto-detect to check the other categories.'
        : 'Include the full error message and nearby stack frames.'),
    steps: [
      'Look for the first failing operation in your own code and inspect its inputs.',
      'Reproduce it with a minimal example. Compare the working and failing inputs.',
      'Search the relevant documentation for the error name or code, leaving out private values.',
    ],
  })
}
