const path = require('path');

// We can test typescript through ts-node or compile on the fly with esbuild/sucrase/ts, or simply write a runner that imports or parses catalogue-data
// Let's check how package.json has scripts or if ts-node is available
console.log('Testing catalogue-data integrity...');
const fs = require('fs');

const fileContent = fs.readFileSync(path.join(__dirname, '..', 'src', 'lib', 'catalogue-data.ts'), 'utf8');

// Quick check: Count categories and services
const catMatches = fileContent.match(/slug:\s*["']([^"']+)["']/g);
console.log('Total slug matches found in catalogue-data.ts:', catMatches ? catMatches.length : 0);

// Check if all 21 services are present
const expectedServices = [
  'meta-growth-engine',
  'google-ads-high-intent',
  'short-form-video-sprint',
  'conversion-landing-page',
  'bespoke-web-platform',
  'whatsapp-crm-core',
  'sales-pipeline-automation',
  'founder-personal-brand',
  'full-funnel-analytics',
  'local-seo-gbp-domination',
  'ad-creative-asset-pack',
  'video-sales-letter-production',
  'sms-email-retention',
  'b2b-cold-outreach-engine',
  'cro-audit-optimization',
  'real-estate-launch-suite',
  'custom-saas-mvp',
  'ai-voice-agent-receptionist',
  'ecommerce-omnichannel-scale',
  'brand-identity-system',
  'cmo-growth-advisory'
];

let allFound = true;
for (const s of expectedServices) {
  if (!fileContent.includes(`"${s}"`) && !fileContent.includes(`'${s}'`)) {
    console.error(`Missing service: ${s}`);
    allFound = false;
  }
}

if (allFound) {
  console.log('All 21 approved services are present in catalogue-data.ts!');
}

// Check 5 packages
const expectedPackages = [
  'launchpad-foundation',
  'digital-authority-build',
  'predictable-inbound-growth',
  'omnisync-scale',
  'market-monopoly-enterprise'
];

for (const p of expectedPackages) {
  if (!fileContent.includes(`"${p}"`) && !fileContent.includes(`'${p}'`)) {
    console.error(`Missing package: ${p}`);
  } else {
    console.log(`Package confirmed: ${p}`);
  }
}

// Check 11 categories
const expectedCategories = [
  'performance-marketing',
  'web-development',
  'crm-automation',
  'brand-creative',
  'analytics-cro',
  'organic-growth',
  'direct-response-media',
  'retention-outreach',
  'specialized-industry',
  'emerging-tech',
  'strategic-advisory'
];

for (const c of expectedCategories) {
  if (!fileContent.includes(`"${c}"`) && !fileContent.includes(`'${c}'`)) {
    console.error(`Missing category: ${c}`);
  } else {
    console.log(`Category confirmed: ${c}`);
  }
}
