const fs = require('fs');
const path = require('path');
const https = require('https');

const VERSION = 'v28.3.3';
const MIRROR_BASE = `https://npmmirror.com/mirrors/electron/${VERSION}/`;
const FILES = [
  `electron-${VERSION}-win32-x64.zip`,
  'SHASUMS256.txt'
];

const cacheDir = path.join(
  process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE, 'AppData', 'Local'),
  'electron',
  'Cache'
);

if (!fs.existsSync(cacheDir)) {
  fs.mkdirSync(cacheDir, { recursive: true });
}

function download(filename) {
  return new Promise((resolve, reject) => {
    const dest = path.join(cacheDir, filename);
    const url = MIRROR_BASE + filename;
    console.log(`Downloading ${url} to ${dest}...`);
    
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        // Handle redirect
        https.get(response.headers.location, (res) => {
          res.pipe(file);
          file.on('finish', () => {
            file.close();
            resolve();
          });
        }).on('error', (err) => {
          fs.unlinkSync(dest);
          reject(err);
        });
        return;
      }
      
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlinkSync(dest);
      reject(err);
    });
  });
}

async function run() {
  for (const file of FILES) {
    try {
      await download(file);
      console.log(`Successfully downloaded ${file}`);
    } catch (e) {
      console.error(`Failed to download ${file}:`, e);
      process.exit(1);
    }
  }
  console.log('Done caching electron binaries.');
}

run();
