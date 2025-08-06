const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('Creating portable version of Countdown Timer...');

// Check if electron-builder is installed
try {
  require.resolve('electron-builder');
} catch (e) {
  console.log('Installing electron-builder package...');
  execSync('npm install electron-builder --save-dev', { stdio: 'inherit' });
}

// Update package.json for portable build
const packageJsonPath = path.join(__dirname, 'package.json');
const packageJson = require(packageJsonPath);

// Add portable configuration
if (!packageJson.build) {
  packageJson.build = {};
}

packageJson.build.win = {
  target: [
    {
      target: 'portable',
      arch: ['x64']
    }
  ],
  icon: 'icon.ico'
};

// Write updated package.json
fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));

// Generate icon if needed
if (!fs.existsSync(path.join(__dirname, 'icon.ico'))) {
  console.log('Generating icon...');
  execSync('node generate-icon.js', { stdio: 'inherit' });
}

// Build portable version
console.log('Building portable version...');
execSync('npx electron-builder --win portable', { stdio: 'inherit' });

console.log('\nPortable version created successfully!');
console.log('You can find the portable executable in the dist folder.');