const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'components', 'common', 'navbar.tsx');
let content = fs.readFileSync(filePath, 'utf8');

const target = `  {
    id: "services",
    label: "Services",
    accentColor: "text-blue-600",
    accentBg: "bg-blue-50 text-blue-700 border-blue-200",
    items: [
      {
        title: "Meta & TikTok Ads",
        description: "High ROAS paid campaigns for real estate & brands",
        href: "/services",
        icon: TrendingUp,
        badge: "Performance",
      },
      {
        title: "Web & App Development",
        description: "Next.js platforms, mobile apps & fast eCommerce stores",
        href: "/services",
        icon: Globe,
      },
      {
        title: "WhatsApp CRM Automation",
        description: "Automated n8n workflows, instant chatbots & lead sync",
        href: "/services",
        icon: Bot,
        badge: "n8n AI",
      },
      {
        title: "Digital Agency Portal",
        description: "See our proven client case studies & growth packages",
        href: "/agency",
        icon: Zap,
      },
    ],
    featured: {
      badge: "Growth Engine",
      title: "Scale Your Business",
      description: "Over PKR 10M+ revenue generated for Pakistani businesses with modern tech.",
      href: "/agency",
      ctaText: "Explore Agency",
    },
  },`;

const replacement = `  {
    id: "services",
    label: "Services",
    accentColor: "text-blue-600",
    accentBg: "bg-blue-50 text-blue-700 border-blue-200",
    items: [
      {
        title: "Custom Offer Builder",
        description: "Interactive real-time 3-bucket pricing & scope builder",
        href: "/offer-builder",
        icon: Sparkles,
        badge: "Interactive",
      },
      {
        title: "Growth Packages & Programs",
        description: "5 battle-tested ready-to-launch commercial systems",
        href: "/programs",
        icon: Zap,
        badge: "Packages",
      },
      {
        title: "Service Catalogue",
        description: "Explore all 21 specialized digital & growth services",
        href: "/services",
        icon: Layers,
      },
      {
        title: "Digital Agency Portal",
        description: "See our proven client case studies & growth packages",
        href: "/agency",
        icon: TrendingUp,
      },
    ],
    featured: {
      badge: "Offer Builder",
      title: "Design Your Package",
      description: "Select services, see transparent pricing with 0 client trust, and dispatch via WhatsApp.",
      href: "/offer-builder",
      ctaText: "Launch Builder",
    },
  },`;

const normalizedContent = content.replace(/\r\n/g, '\n');
const normalizedTarget = target.replace(/\r\n/g, '\n');
const normalizedReplacement = replacement.replace(/\r\n/g, '\n');

if (normalizedContent.includes(normalizedTarget)) {
  const updated = normalizedContent.replace(normalizedTarget, normalizedReplacement);
  // preserve original line endings if file had CRLF
  const finalContent = content.includes('\r\n') ? updated.replace(/\n/g, '\r\n') : updated;
  fs.writeFileSync(filePath, finalContent, 'utf8');
  console.log('Successfully updated navbar.tsx!');
} else {
  console.error('Target not found in navbar.tsx');
  process.exit(1);
}
