import { marked } from 'marked'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { basename, join } from 'node:path'

const files = process.argv.slice(2)
if (!files.length) {
  console.error('Usage: node md-to-html.mjs <file1.md> [file2.md ...]')
  process.exit(1)
}

const outDir = join(process.cwd(), 'printable')
mkdirSync(outDir, { recursive: true })

// Turn "- [ ]" / "- [x]" into styled checkbox list items before markdown parsing
function preprocess(md) {
  return md
    .replace(/^(\s*)-\s+\[ \]\s+/gm, '$1- ☐ ')
    .replace(/^(\s*)-\s+\[[xX]\]\s+/gm, '$1- ☑ ')
}

const css = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
    color: #1a2230; line-height: 1.6; max-width: 820px;
    margin: 0 auto; padding: 48px 40px; font-size: 15px;
  }
  h1 { font-size: 30px; line-height: 1.2; margin: 0 0 8px; letter-spacing: -0.02em; }
  h1 + p { color: #5b6472; margin-top: 0; }
  h2 { font-size: 21px; margin: 34px 0 12px; padding-bottom: 6px; border-bottom: 2px solid #eceef2; letter-spacing: -0.01em; }
  h3 { font-size: 16px; margin: 22px 0 6px; }
  p, li { color: #2b3444; }
  a { color: #2563eb; text-decoration: none; }
  code { background: #f2f4f7; padding: 1px 6px; border-radius: 4px; font-size: 13px;
    font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; color: #b3005a; }
  strong { color: #0f1623; }
  hr { border: none; border-top: 1px solid #e3e7ec; margin: 30px 0; }
  ul { padding-left: 22px; }
  li { margin: 3px 0; }
  li::marker { color: #9aa3b0; }
  table { border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 14px; }
  th, td { border: 1px solid #e3e7ec; padding: 8px 12px; text-align: left; vertical-align: top; }
  th { background: #f7f8fa; font-weight: 600; }
  tr:nth-child(even) td { background: #fbfcfd; }
  blockquote { border-left: 3px solid #d5dae1; margin: 14px 0; padding: 2px 16px; color: #5b6472; }
  /* Checkbox glyphs a touch larger */
  li:first-letter { }
  @media print {
    body { padding: 0; max-width: none; font-size: 11.5pt; }
    h2 { break-after: avoid; }
    h3 { break-after: avoid; }
    table, tr, li { break-inside: avoid; }
    a { color: #1a2230; }
  }
`

for (const f of files) {
  const md = preprocess(readFileSync(f, 'utf8'))
  const bodyHtml = marked.parse(md, { gfm: true })
  const title = (md.match(/^#\s+(.+)$/m)?.[1] || basename(f)).trim()
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${css}</style>
</head>
<body>
${bodyHtml}
</body>
</html>`
  const out = join(outDir, basename(f).replace(/\.md$/, '.html'))
  writeFileSync(out, html)
  console.log('Wrote', out)
}
