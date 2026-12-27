#!/usr/bin/env node
import { analyze, limit } from './engine.js'

if (process.stdin.isTTY || process.argv.includes('--help')) {
  console.log('Pipe a log to node cli.js [--json] or use node cli.js < error.log')
} else {
  try {
    let input = ''
    process.stdin.setEncoding('utf8')
    for await (const chunk of process.stdin) {
      input += chunk
      if (input.length > limit) throw new RangeError('Use at most 100,000 characters.')
    }
    const r = analyze(input)
    const plain = [
      r.language,
      r.location,
      r.title,
      r.reason,
      ...r.steps.map((s, i) => i + 1 + '. ' + s),
      r.code,
    ]
      .filter(Boolean)
      .join('\n')
    console.log(
      process.argv.includes('--json')
        ? JSON.stringify(r, null, 2)
        : plain.replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g, ''),
    )
    if (!r.matched) process.exitCode = 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
