const fs = require('fs');
const content = fs.readFileSync('WATECH_COMPLETE_SERVICE_CATALOGUE.md', 'utf8');
const lines = content.split('\n');
const headings = lines.filter(l => l.startsWith('### ') || l.startsWith('## ')).slice(0, 40);
console.log(headings.join('\n'));
