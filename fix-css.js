const fs = require('fs');
const path = require('path');

const cssFilePath = path.join(__dirname, 'style.css');

// Read the CSS file
let cssContent = fs.readFileSync(cssFilePath, 'utf8');

// Add appearance after -webkit-appearance: button
cssContent = cssContent.replace(
  /(-webkit-appearance: button;\s*\/\* 1 \*\/)/g,
  '$1\n  appearance: button;\n  /* 1 */'
);

// Add appearance after -webkit-appearance: textfield
cssContent = cssContent.replace(
  /(-webkit-appearance: textfield;\s*\/\* 1 \*\/)/g,
  '$1\n  appearance: textfield;\n  /* 1 */'
);

// Remove vertical-align: middle from elements that have display: block
cssContent = cssContent.replace(
  /(display: block;\s*\/\* 1 \*\/\s*)\n\s*vertical-align: middle;\s*\/\* 2 \*\//g,
  '$1'
);

// Write the modified file
fs.writeFileSync(cssFilePath, cssContent, 'utf8');

console.log('✅ تم إصلاح تحذيرات CSS بنجاح!');
