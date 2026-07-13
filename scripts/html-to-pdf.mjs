import { chromium } from 'playwright-core'
import { readdirSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { homedir } from 'node:os'

// Resolve the Playwright-managed ARM Chromium binary
const chromeDir = join(homedir(), '.cache/ms-playwright')
const build = readdirSync(chromeDir).find(d => d.startsWith('chromium-'))
const executablePath = join(chromeDir, build, 'chrome-linux/chrome')

const htmlDir = join(process.cwd(), 'printable')
const pdfDir = join(process.cwd(), 'pdf')
mkdirSync(pdfDir, { recursive: true })

const files = process.argv.length > 2
  ? process.argv.slice(2)
  : readdirSync(htmlDir).filter(f => f.endsWith('.html')).map(f => join(htmlDir, f))

const browser = await chromium.launch({
  executablePath,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
})

for (const f of files) {
  const page = await browser.newPage()
  await page.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' })
  const out = join(pdfDir, f.split('/').pop().replace(/\.html$/, '.pdf'))
  await page.pdf({
    path: out,
    format: 'A4',
    printBackground: true,
    margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' },
  })
  await page.close()
  console.log('Wrote', out)
}

await browser.close()
