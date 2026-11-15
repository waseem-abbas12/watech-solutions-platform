const fs = require('fs');
const content = fs.readFileSync('src/lib/catalogue-data.ts', 'utf8');
const regex = /id:\s*"([^"]+)",\s*categoryId:[^,]+,\s*categorySlug:[^,]+,\s*slug:\s*"([^"]+)"/g;
let m;
let count = 0;
while ((m = regex.exec(content)) !== null) {
  count++;
  console.log(`${count}. ID: ${m[1]} | SLUG: ${m[2]}`);
}
