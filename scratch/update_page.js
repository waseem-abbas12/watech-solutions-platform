const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

const target1 = `              <Link
                href="/agency"
                className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 group/btn"
              >
                <span>{sectorsContent.agencyBtn}</span>
                <ArrowRight className={\`w-4 h-4 transition-transform \${isRTL ? "rotate-180" : "group-hover/btn:translate-x-1"}\`} />
              </Link>`;

const replacement1 = `              <div className="flex flex-col gap-2">
                <Link
                  href="/agency"
                  className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 group/btn"
                >
                  <span>{sectorsContent.agencyBtn}</span>
                  <ArrowRight className={\`w-4 h-4 transition-transform \${isRTL ? "rotate-180" : "group-hover/btn:translate-x-1"}\`} />
                </Link>
                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 pt-1">
                  <Link href="/offer-builder" className="hover:text-emerald-400 font-semibold transition-colors flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400" /> Custom Offer Builder
                  </Link>
                  <span className="text-slate-600">•</span>
                  <Link href="/programs" className="hover:text-blue-400 font-semibold transition-colors">
                    Growth Packages →
                  </Link>
                </div>
              </div>`;

const target2 = `            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#2563EB] hover:bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all group"
              >
                <span>{t.common.exploreMore}</span>
                <ArrowRight className={\`w-4 h-4 transition-transform \${isRTL ? "rotate-180" : "group-hover:translate-x-1"}\`} />
              </Link>
            </div>`;

const replacement2 = `            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/offer-builder"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/25 transition-all group"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Custom Offer Builder</span>
              </Link>
              <Link
                href="/programs"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all"
              >
                <span>Growth Packages</span>
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#2563EB] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/25 transition-all group"
              >
                <span>{t.common.exploreMore}</span>
                <ArrowRight className={\`w-3.5 h-3.5 transition-transform \${isRTL ? "rotate-180" : "group-hover:translate-x-1"}\`} />
              </Link>
            </div>`;

const normalizedContent = content.replace(/\r\n/g, '\n');
const normalizedTarget1 = target1.replace(/\r\n/g, '\n');
const normalizedReplacement1 = replacement1.replace(/\r\n/g, '\n');
const normalizedTarget2 = target2.replace(/\r\n/g, '\n');
const normalizedReplacement2 = replacement2.replace(/\r\n/g, '\n');

if (!normalizedContent.includes(normalizedTarget1)) {
  console.error('Target 1 not found');
  process.exit(1);
}
if (!normalizedContent.includes(normalizedTarget2)) {
  console.error('Target 2 not found');
  process.exit(1);
}

let updated = normalizedContent.replace(normalizedTarget1, normalizedReplacement1);
updated = updated.replace(normalizedTarget2, normalizedReplacement2);

const finalContent = content.includes('\r\n') ? updated.replace(/\n/g, '\r\n') : updated;
fs.writeFileSync(filePath, finalContent, 'utf8');
console.log('Successfully updated page.tsx with Offer Builder & Programs links!');
