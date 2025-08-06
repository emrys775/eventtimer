const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Generating icon.ico from icon.svg...');

// Check if sharp is installed
try {
  require.resolve('sharp');
} catch (e) {
  console.log('Installing sharp package for image conversion...');
  execSync('npm install sharp --save-dev', { stdio: 'inherit' });
}

// Now that we're sure sharp is installed, require it
const sharp = require('sharp');

// Create temp directory if it doesn't exist
if (!fs.existsSync(path.join(__dirname, 'temp'))) {
  fs.mkdirSync(path.join(__dirname, 'temp'));
}

// Sizes needed for ico file
const sizes = [16, 24, 32, 48, 64, 128, 256];

// Generate PNG files of different sizes
Promise.all(
  sizes.map(size => {
    return sharp(path.join(__dirname, 'icon.svg'))
      .resize(size, size)
      .toFile(path.join(__dirname, `temp/icon-${size}.png`));
  })
).then(() => {
  // Check if png2ico is installed
  try {
    require.resolve('png2ico');
  } catch (e) {
    console.log('Installing png2ico package...');
    execSync('npm install png2ico --save-dev', { stdio: 'inherit' });
  }

  const png2ico = require('png2ico');

  // Create array of PNG file buffers
  const pngFiles = sizes.map(size => {
    return fs.readFileSync(path.join(__dirname, `temp/icon-${size}.png`));
  });

  // Convert to ICO
  png2ico(pngFiles)
    .then(buf => {
      fs.writeFileSync(path.join(__dirname, 'icon.ico'), buf);
      console.log('icon.ico generated successfully!');

      // Clean up temp files
      sizes.forEach(size => {
        fs.unlinkSync(path.join(__dirname, `temp/icon-${size}.png`));
      });
      fs.rmdirSync(path.join(__dirname, 'temp'));
    })
    .catch(err => {
      console.error('Error generating icon.ico:', err);
    });
});