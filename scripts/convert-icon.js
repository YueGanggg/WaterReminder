const sharp = require('sharp');
const fs = require('fs');

async function convert() {
  const pngToIco = (await import('png-to-ico')).default;
  const svgBuffer = fs.readFileSync('./resources/icon.svg');
  
  // Create PNG for Tray and generic use (256x256)
  await sharp(svgBuffer)
    .resize(256, 256)
    .png()
    .toFile('./resources/icon.png');
    
  console.log('Converted icon.svg to icon.png');
  
  // Create ICO from PNG
  const buf = await pngToIco('./resources/icon.png');
  fs.writeFileSync('./resources/icon.ico', buf);
  
  console.log('Converted icon.png to icon.ico');
}

convert().catch(console.error);
