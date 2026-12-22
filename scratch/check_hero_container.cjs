const fs = require('fs');
const path = require('path');

const cssPath = path.resolve(__dirname, '../../joli enterprises/src/styles/index.css');
const css = fs.readFileSync(cssPath, 'utf8');

const idx = css.indexOf('.hero-container-centered');
console.log(css.slice(idx, idx + 1600));
