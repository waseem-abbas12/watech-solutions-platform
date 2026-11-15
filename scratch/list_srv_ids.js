const fs = require('fs');
const content = fs.readFileSync('src/lib/catalogue-data.ts', 'utf8');
const regex = /id:\s*"(srv-[^"]+)"/g;
let m;
let count = 0;
while ((m = regex.exec(content)) !== null) {
  count++;
  console.log(`${count}. Service ID: ${m[1]}`);
}
