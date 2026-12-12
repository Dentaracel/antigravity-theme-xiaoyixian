/* Offline Theme Manager for Antigravity IDE (Backup, External CSP-Safe Script, Checksum Sync, Restore) */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MARKER_START = '<!-- BEGIN_AG_CUSTOM_THEME -->';
const MARKER_END = '<!-- END_AG_CUSTOM_THEME -->';
const CHECKSUM_KEY = 'vs/code/electron-browser/workbench/workbench.html';

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function vscodeChecksum(buf) {
  return crypto.createHash('md5').update(buf).digest('base64').replace(/=+$/, '');
}

function resolveTarget(customPath) {
  if (customPath) {
    const p = path.resolve(customPath);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }

  const candidates = process.platform === 'win32'
    ? [
        process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'Antigravity IDE', 'resources', 'app', 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
        process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'Antigravity', 'resources', 'app', 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
        process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Antigravity IDE', 'resources', 'app', 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
        process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Antigravity', 'resources', 'app', 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html')
      ].filter(Boolean)
    : process.platform === 'darwin'
    ? ['/Applications/Antigravity.app/Contents/Resources/app/out/vs/code/electron-browser/workbench/workbench.html']
    : ['/opt/Antigravity/resources/app/out/vs/code/electron-browser/workbench/workbench.html'];

  return candidates.find((c) => fs.existsSync(c)) || candidates[0] || '';
}

function resolveProductJson(workbenchPath) {
  // workbench.html is at .../resources/app/out/vs/code/electron-browser/workbench/workbench.html
  return path.resolve(path.dirname(workbenchPath), '..', '..', '..', '..', '..', 'product.json');
}

function patchHtmlFile(filePath, injection) {
  const backupPath = `${filePath}.bak`;
  const hashPath = `${filePath}.bak.sha256`;
  const raw = fs.readFileSync(filePath);

  if (!fs.existsSync(backupPath)) {
    fs.writeFileSync(backupPath, raw);
    fs.writeFileSync(hashPath, sha256(raw), 'utf8');
    console.log(`[OK] Backup dibuat: ${backupPath}`);
  } else {
    console.log(`[INFO] Menggunakan backup yang sudah ada: ${backupPath}`);
  }

  let html = raw.toString('utf8');
  const cleanRegex = new RegExp(`${MARKER_START}[\\s\\S]*?${MARKER_END}`, 'g');
  html = html.replace(cleanRegex, '');

  if (html.includes('</html>')) {
    html = html.replace('</html>', `${injection}\n</html>`);
  } else if (html.includes('</body>')) {
    html = html.replace('</body>', `${injection}\n</body>`);
  } else {
    html += `\n${injection}\n`;
  }

  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, html, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function install(targetPath) {
  if (!targetPath || !fs.existsSync(targetPath)) {
    throw new Error(`File workbench.html tidak ditemukan: ${targetPath}`);
  }

  // 1. Write external JS bundle & character image next to workbench.html (passes CSP)
  const presetsJson = fs.readFileSync(path.join(__dirname, 'presets.json'), 'utf8');
  const injectorJs = fs.readFileSync(path.join(__dirname, 'theme-injector.js'), 'utf8');
  const bundlePath = path.join(path.dirname(targetPath), 'ag-custom-theme.js');
  fs.writeFileSync(bundlePath, `window.__AG_THEME_PRESETS__ = ${presetsJson};\n${injectorJs}\n`, 'utf8');

  const charSrc = path.join(__dirname, 'character.png');
  const charDest = path.join(path.dirname(targetPath), 'ag-custom-character.png');
  if (fs.existsSync(charSrc)) {
    fs.copyFileSync(charSrc, charDest);
  }

  // 2. Patch workbench.html
  const injection = `${MARKER_START}\n\t<script src="./ag-custom-theme.js"></script>\n\t${MARKER_END}`;
  patchHtmlFile(targetPath, injection);
  console.log(`[OK] Tema berhasil dipasang ke: ${targetPath}`);

  // 3. Update product.json checksum so "corrupt installation" notice disappears
  const productPath = resolveProductJson(targetPath);
  if (fs.existsSync(productPath)) {
    const productBak = `${productPath}.bak`;
    const productRaw = fs.readFileSync(productPath, 'utf8');
    if (!fs.existsSync(productBak)) {
      fs.writeFileSync(productBak, productRaw, 'utf8');
    }
    const product = JSON.parse(productRaw);
    if (product.checksums && product.checksums[CHECKSUM_KEY]) {
      product.checksums[CHECKSUM_KEY] = vscodeChecksum(fs.readFileSync(targetPath));
      fs.writeFileSync(productPath, JSON.stringify(product, null, '\t'), 'utf8');
      console.log('[OK] Checksum product.json diperbarui.');
    }
  }
}

function restore(targetPath) {
  const backupPath = `${targetPath}.bak`;
  const hashPath = `${targetPath}.bak.sha256`;

  if (!fs.existsSync(backupPath)) {
    throw new Error(`Backup tidak ditemukan: ${backupPath}`);
  }

  const bakData = fs.readFileSync(backupPath);
  if (fs.existsSync(hashPath)) {
    const expected = fs.readFileSync(hashPath, 'utf8').trim();
    if (sha256(bakData) !== expected) {
      throw new Error('Verifikasi SHA-256 backup gagal! Proses restore dibatalkan.');
    }
  }

  fs.writeFileSync(targetPath, bakData);
  fs.unlinkSync(backupPath);
  if (fs.existsSync(hashPath)) fs.unlinkSync(hashPath);

  const jetskiPath = path.join(path.dirname(targetPath), 'workbench-jetski-agent.html');
  const jetskiBak = `${jetskiPath}.bak`;
  const jetskiHash = `${jetskiPath}.bak.sha256`;
  if (fs.existsSync(jetskiBak)) {
    fs.writeFileSync(jetskiPath, fs.readFileSync(jetskiBak));
    fs.unlinkSync(jetskiBak);
    if (fs.existsSync(jetskiHash)) fs.unlinkSync(jetskiHash);
  }

  const bundlePath = path.join(path.dirname(targetPath), 'ag-custom-theme.js');
  if (fs.existsSync(bundlePath)) fs.unlinkSync(bundlePath);

  const charDest = path.join(path.dirname(targetPath), 'ag-custom-character.png');
  if (fs.existsSync(charDest)) fs.unlinkSync(charDest);

  const productPath = resolveProductJson(targetPath);
  const productBak = `${productPath}.bak`;
  if (fs.existsSync(productBak)) {
    fs.writeFileSync(productPath, fs.readFileSync(productBak));
    fs.unlinkSync(productBak);
  }

  console.log('[OK] Antigravity berhasil dikembalikan ke kondisi asli.');
}

function status(targetPath) {
  if (!targetPath || !fs.existsSync(targetPath)) {
    console.log(`[STATUS] workbench.html tidak ditemukan (${targetPath})`);
    return;
  }
  const hasBak = fs.existsSync(`${targetPath}.bak`);
  console.log(`[STATUS] Target  : ${targetPath}`);
  console.log(`[STATUS] Kondisi : ${hasBak ? 'TERPASANG TEMA (Backup tersedia)' : 'ASLI / STOCK'}`);
}

const action = process.argv[2] || 'status';
const customPath = process.argv[3];
const targetPath = resolveTarget(customPath);

try {
  if (action === 'install') install(targetPath);
  else if (action === 'restore') restore(targetPath);
  else status(targetPath);
} catch (err) {
  console.error(`[ERROR] ${err.message}`);
  process.exit(1);
}
