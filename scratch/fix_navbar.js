const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'src', 'components', 'common', 'navbar.tsx');
let content = fs.readFileSync(file, 'utf8');

// Replace desktop links
const desktopRegex = /<Link\s+href="\/blog"[\s\S]*?Contact\s+<\/Link>/;
const desktopNew = `<Link
            href="/packages"
            className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-[#2563EB] hover:bg-blue-50/60 transition-colors"
          >
            Packages
          </Link>
          <Link
            href="/portfolio"
            className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-[#2563EB] hover:bg-blue-50/60 transition-colors"
          >
            Portfolio
          </Link>
          <Link
            href="/how-it-works"
            className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-[#2563EB] hover:bg-blue-50/60 transition-colors"
          >
            How It Works
          </Link>
          <Link
            href="/contact"
            className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-[#2563EB] hover:bg-blue-50/60 transition-colors"
          >
            Contact
          </Link>`;

if (desktopRegex.test(content)) {
  content = content.replace(desktopRegex, desktopNew);
  console.log('Desktop regex matched and replaced!');
}

// Clean up mobile links
const mobileRegex = /<Link\s+href="\/blog"[\s\S]*?Contact\s+<\/Link>\s*<\/div>/;
const mobileNew = `<Link
                  href="/packages"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center p-3 rounded-xl bg-blue-50 text-blue-800 font-bold text-xs border border-blue-200 transition-colors"
                >
                  Packages
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setIsOpen(false)}
                  className="col-span-2 flex items-center justify-center p-3 rounded-xl bg-slate-900 text-white font-bold text-xs transition-colors"
                >
                  Contact & Consultation
                </Link>
              </div>`;

if (mobileRegex.test(content)) {
  content = content.replace(mobileRegex, mobileNew);
  console.log('Mobile regex matched and replaced!');
}

fs.writeFileSync(file, content, 'utf8');
