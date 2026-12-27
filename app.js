import { analyze, languages, limit } from './engine.js'
import { examples } from './examples.js'

const $ = (selector) => document.querySelector(selector)
const input = $('#input'),
  lang = $('#lang'),
  result = $('#result'),
  dialog = $('dialog'),
  editor = $('#editor')
const history = []
function element(tag, text, parent, cls) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (cls) el.className = cls
  if (parent) parent.append(el)
  return el
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('class', 'icon ' + name)
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', 'icons.svg#' + name)
  svg.append(use)
  return svg
}
document.querySelectorAll('[data-icon]').forEach((i) => i.replaceWith(icon(i.dataset.icon)))
function action(parent, name, symbol, handler) {
  const b = element('button', name, parent)
  b.prepend(icon(symbol))
  b.onclick = handler
  return b
}
let timer
function notify(text) {
  clearTimeout(timer)
  $('#toast').textContent = text
  timer = setTimeout(() => ($('#toast').textContent = ''), 3500)
}
function theme(dark) {
  document.documentElement.classList.toggle('dark', dark)
  $('#theme').replaceChildren(icon(dark ? 'sun' : 'moon'))
  $('#theme').setAttribute('aria-pressed', String(dark))
  try {
    localStorage.setItem('ete-theme', dark ? 'dark' : 'light')
  } catch {}
}
try {
  theme(localStorage.getItem('ete-theme') === 'dark')
} catch {}
$('#theme').onclick = () => theme(!document.documentElement.classList.contains('dark'))
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#mod').textContent = '⌘'
for (const name of languages) lang.add(new Option(name, name))

function update() {
  result.hidden = true
  result.replaceChildren()
  $('#selected').textContent = lang.value || 'Auto-detect'
  $('#clear').hidden = !input.value
  const n = input.value.split('\n').length
  $('#numbers').textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n')
  $('#numbers').scrollTop = input.scrollTop
}
input.oninput = lang.onchange = update
input.onscroll = () => ($('#numbers').scrollTop = input.scrollTop)
function load(value, language = '') {
  if (value.length > limit) return notify('Choose an excerpt under 100,000 characters.')
  input.value = value
  input.scrollTop = input.scrollLeft = 0
  lang.value = language
  update()
  input.focus()
  input.setSelectionRange(0, 0)
}
$('#clear').onclick = () => load('')
$('#paste').onclick = async () => {
  try {
    const text = await navigator.clipboard.readText()
    if (!text.trim()) return notify('Clipboard has no text.')
    load(text, lang.value)
  } catch {
    input.focus()
    notify('Use Ctrl+V or ⌘V to paste in the editor.')
  }
}
async function read(file) {
  if (!file) return
  if (file.size > limit * 4) return notify('Choose a smaller log file.')
  try {
    const content = await file.text()
    if (/[\u0000\ufffd]/.test(content)) return notify('Choose a UTF-8 text file.')
    if (!content.trim()) return notify('That file is empty.')
    load(content, lang.value)
  } catch {
    notify('Couldn’t read that file. Paste its text instead.')
  }
}
$('#upload').onclick = () => $('#file').click()
$('#file').onchange = (e) => {
  read(e.target.files[0])
  e.target.value = ''
}
editor.ondragover = (e) => e.preventDefault()
editor.ondrop = (e) => {
  if (e.dataTransfer.files.length) {
    e.preventDefault()
    read(e.dataTransfer.files[0])
  }
}
function expand(full) {
  editor.classList.toggle('large', full)
  $('#expand').replaceChildren(icon(full ? 'minimize-2' : 'maximize-2'))
  $('#expand').title = full ? 'Collapse editor' : 'Expand editor'
  $('#expand').setAttribute('aria-label', $('#expand').title)
  for (const el of document.querySelectorAll('header,.hero,#examples,.meta,#result'))
    el.inert = full
}
$('#expand').onclick = () => {
  expand(!editor.classList.contains('large'))
  input.focus()
}
document.addEventListener('keydown', (e) => {
  if (dialog.open) return
  if (e.key === 'Escape') expand(false)
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    run()
  }
})
function modal(title) {
  $('#title').textContent = title
  $('#body').replaceChildren()
  dialog.setAttribute('aria-labelledby', 'title')
  dialog.showModal()
  dialog.scrollTop = 0
  return $('#body')
}
$('#close').onclick = () => dialog.close()
function entry(parent, [language, name, text], card = false, restore = false) {
  const symbol = ['JavaScript', 'TypeScript', 'Python', 'React', 'Git'].includes(language)
    ? language.toLowerCase()
    : 'file-code-2'
  const b = action(parent, '', symbol, () => {
    dialog.close()
    load(text, restore ? language : '')
    if (restore) run()
    else if (!card) editor.scrollIntoView({ block: 'center' })
  })
  b.className = card ? 'example' : 'entry'
  element('strong', language || 'Auto-detect', b)
  element('small', name, b)
}
examples.slice(0, 4).forEach((x) => entry($('#cards'), x, true))
$('#all').onclick = () => {
  const body = modal('Example errors')
  examples.forEach((x) => entry(body, x))
}
$('#history').onclick = () => {
  const body = modal('History')
  element(
    'p',
    history.length
      ? 'Your last 10 analyses stay in this tab until you refresh or close it.'
      : 'No errors analyzed in this tab yet. History clears when you refresh or close the tab.',
    body,
  )
  if (history.length)
    action(body, 'Clear history', 'trash-2', () => {
      history.length = 0
      dialog.close()
      notify('History cleared')
    })
  history.forEach((x) => entry(body, x, false, true))
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    notify('Copied to clipboard')
  } catch {
    const field = element('textarea', '', modal('Select and copy'))
    field.value = text
    field.focus()
    field.select()
  }
}
function run() {
  let r
  try {
    r = analyze(input.value, lang.value)
  } catch (e) {
    input.focus()
    notify(e.message)
    return
  }
  expand(false)
  const previous = history.findIndex((x) => x[2] === input.value && x[0] === lang.value)
  if (previous >= 0) history.splice(previous, 1)
  history.unshift([lang.value, r.title, input.value])
  history.splice(10)
  result.replaceChildren()
  const report = [
    r.language + ' — ' + r.title,
    r.location,
    r.reason,
    ...r.steps.map((s, i) => i + 1 + '. ' + s),
    r.code,
  ]
    .filter(Boolean)
    .join('\n\n')
  const row = element('div', '', result, 'row')
  element('b', r.language + (r.location ? ' · ' + r.location : ''), row)
  action(row, 'Copy fix', 'copy', () => copy(report))
  action(row, 'Edit', 'terminal', () => {
    input.focus()
    editor.scrollIntoView({ block: 'center' })
  })
  element('h2', r.title, result)
  element('p', r.reason, result)
  element('h3', r.matched ? 'How to fix it' : 'What to check', result)
  const list = element('ol', '', result)
  r.steps.forEach((step) => element('li', step, list))
  if (r.code) {
    const bar = element('div', '', result, 'row')
    element('h3', 'Example', bar)
    action(bar, 'Copy code', 'copy', () => copy(r.code))
    element('pre', r.code, result)
  }
  const details = element('details', '', result)
  element('summary', r.matched ? 'Matched error line' : 'Selected line', details)
  element('pre', r.line, details)
  result.hidden = false
  result.focus({ preventScroll: true })
  result.scrollIntoView({ block: 'start' })
}
$('#run').onclick = run
update()
