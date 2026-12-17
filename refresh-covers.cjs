// Rebuild the file:// fallback with Node.js. The hosted site uses the original assets.
const fs = require('node:fs')
const path = require('node:path')
const dir = path.join(__dirname, 'assets')
const images = {}
for (const file of ['homes.svg','neevora-desktop.webp','agency.svg','buzzy-desktop.webp','showbo-icon.webp','showbo-windows-appearance.webp','freeground-icon.png','freegroundUI-desktop.webp','matri-icon.png','matri-desktop.webp']) {
  const type = file.endsWith('.svg') ? 'svg+xml' : path.extname(file).slice(1)
  images[file] = 'data:image/' + type + ';base64,' + fs.readFileSync(path.join(dir, file)).toString('base64')
}
fs.writeFileSync(path.join(dir, 'local-covers.js'), 'window.localCovers=' + JSON.stringify(images))

