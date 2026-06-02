const fs = require('fs');
const path = require('path');
const https = require('https');
const { spawnSync } = require('child_process');

const WIN_CODE_SIGN = 'winCodeSign-2.6.0';
const URL = `https://registry.npmmirror.com/-/binary/electron-builder-binaries/${WIN_CODE_SIGN}/${WIN_CODE_SIGN}.7z`;

const cacheBase = path.join(
  process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE, 'AppData', 'Local'),
  'electron-builder',
  'Cache'
);
const winCodeSignDir = path.join(cacheBase, 'winCodeSign');
const destNative = path.join(winCodeSignDir, WIN_CODE_SIGN);
const zipPath = path.join(winCodeSignDir, `${WIN_CODE_SIGN}.7z`);

if (!fs.existsSync(winCodeSignDir)) {
  fs.mkdirSync(winCodeSignDir, { recursive: true });
}

function download() {
  return new Promise((resolve, reject) => {
    console.log(`Downloading ${URL}...`);
    const file = fs.createWriteStream(zipPath);
    https.get(URL, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        https.get(response.headers.location, (res) => {
          res.pipe(file);
          file.on('finish', () => { file.close(); resolve(); });
        });
        return;
      }
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => {
      fs.unlinkSync(zipPath);
      reject(err);
    });
  });
}

async function run() {
  if (fs.existsSync(destNative)) {
    console.log(`Cache already exists at ${destNative}.`);
    return;
  }
  
  await download();
  console.log(`Downloaded to ${zipPath}. Extracting...`);
  
  const sevenZipPath = path.join(__dirname, '..', 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe');
  if (!fs.existsSync(sevenZipPath)) {
    console.error('7za.exe not found at', sevenZipPath);
    process.exit(1);
  }
  
  // Create the exact folder app-builder expects
  fs.mkdirSync(destNative, { recursive: true });
  
  const result = spawnSync(sevenZipPath, ['x', zipPath, `-o${destNative}`, '-y']);
  if (result.error) {
    console.error('Extraction failed:', result.error);
    process.exit(1);
  }
  
  console.log(`Successfully cached winCodeSign into ${destNative}. (Ignored symlink warnings)`);
}

run().catch(console.error);
