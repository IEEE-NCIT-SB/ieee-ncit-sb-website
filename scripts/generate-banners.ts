import { writeFileSync } from "node:fs";
import { join } from "node:path";

const eventsBanners = [
  {
    filename: "ncit-tech-summit-2026.svg",
    title: "NCIT TECH SUMMIT 2026",
    subtitle: "Artificial Intelligence • Cloud • Research",
    badge: "ANNUAL FLAGSHIP SUMMIT",
    accentColor: "#00B5E2",
    icon: `<g stroke="#00B5E2" stroke-width="3" fill="none" stroke-linecap="round">
      <circle cx="400" cy="200" r="50" stroke-dasharray="6 6" />
      <circle cx="400" cy="200" r="25" />
      <path d="M350 200h-40M450 200h40M400 150v-40M400 250v40" />
      <circle cx="310" cy="200" r="8" fill="#00B5E2" />
      <circle cx="490" cy="200" r="8" fill="#00B5E2" />
      <circle cx="400" cy="110" r="8" fill="#00B5E2" />
      <circle cx="400" cy="290" r="8" fill="#00B5E2" />
    </g>`,
  },
  {
    filename: "wie-tech-leadership.svg",
    title: "WOMEN IN ENGINEERING",
    subtitle: "Leadership Symposium & Mentorship Pods",
    badge: "IEEE WIE AFFINITY GROUP",
    accentColor: "#FFC72C",
    icon: `<g stroke="#FFC72C" stroke-width="3" fill="none" stroke-linecap="round">
      <circle cx="400" cy="190" r="38" />
      <path d="M400 228v60M375 260h50M350 200c0 40 100 40 100 0" />
      <circle cx="340" cy="160" r="6" fill="#FFC72C" />
      <circle cx="460" cy="160" r="6" fill="#FFC72C" />
    </g>`,
  },
  {
    filename: "ieeextreme-20-bootcamp.svg",
    title: "IEEEXTREME 20.0 BOOTCAMP",
    subtitle: "24-Hour Competitive Programming Intensive",
    badge: "GLOBAL VIRTUAL HACKATHON",
    accentColor: "#00B5E2",
    icon: `<g stroke="#00B5E2" stroke-width="3" fill="none" stroke-linecap="round">
      <rect x="330" y="145" width="140" height="100" rx="8" />
      <path d="M355 185l20 15-20 15M395 215h25" />
      <path d="M370 245l-15 20h90l-15-20" />
    </g>`,
  },
  {
    filename: "iot-embedded-esp32.svg",
    title: "HANDS-ON ESP32 & IOT",
    subtitle: "Hardware Interfacing & Cloud Telemetry",
    badge: "TECHNICAL WORKSHOP",
    accentColor: "#78BE20",
    icon: `<g stroke="#78BE20" stroke-width="3" fill="none" stroke-linecap="round">
      <rect x="340" y="150" width="120" height="90" rx="6" />
      <circle cx="400" cy="195" r="18" />
      <path d="M360 135v15M380 135v15M400 135v15M420 135v15M440 135v15" />
      <path d="M360 240v15M380 240v15M400 240v15M420 240v15M440 240v15" />
    </g>`,
  },
  {
    filename: "autonomous-robotics-challenge.svg",
    title: "AUTONOMOUS ROBOTICS",
    subtitle: "Line Follower & Maze Solving Arena",
    badge: "ENGINEERING TOURNAMENT",
    accentColor: "#00B5E2",
    icon: `<g stroke="#00B5E2" stroke-width="3" fill="none" stroke-linecap="round">
      <circle cx="400" cy="195" r="45" />
      <circle cx="385" cy="185" r="8" fill="#00B5E2" />
      <circle cx="415" cy="185" r="8" fill="#00B5E2" />
      <path d="M380 215h40M400 150v-20M390 130h20" />
      <rect x="325" y="180" width="15" height="30" rx="3" fill="#00B5E2" />
      <rect x="460" y="180" width="15" height="30" rx="3" fill="#00B5E2" />
    </g>`,
  },
  {
    filename: "open-source-git-workshop.svg",
    title: "OPEN SOURCE & STANDARDS",
    subtitle: "Git Workflows & Collaborative Engineering",
    badge: "HANDS-ON BOOTCAMP",
    accentColor: "#FFA300",
    icon: `<g stroke="#FFA300" stroke-width="3" fill="none" stroke-linecap="round">
      <circle cx="360" cy="170" r="12" />
      <circle cx="360" cy="225" r="12" />
      <circle cx="440" cy="195" r="12" />
      <path d="M360 182v31M360 182c0 20 80 0 80 13" />
    </g>`,
  },
];

const blogBanners = [
  {
    filename: "quantum-computing-frontier.svg",
    title: "QUANTUM COMPUTING",
    subtitle: "A Student Guide to Qubits & Qiskit",
    badge: "RESEARCH INSIGHTS",
    accentColor: "#00B5E2",
    icon: `<g stroke="#00B5E2" stroke-width="3" fill="none" stroke-linecap="round">
      <ellipse cx="400" cy="195" rx="55" ry="22" transform="rotate(-30 400 195)" />
      <ellipse cx="400" cy="195" rx="55" ry="22" transform="rotate(30 400 195)" />
      <circle cx="400" cy="195" r="14" fill="#00B5E2" />
    </g>`,
  },
  {
    filename: "ieeextreme-podium-journey.svg",
    title: "IEEEXTREME 19.0 ROAD",
    subtitle: "Regional Top 3: Strategy & Teamwork",
    badge: "COMPETITION DEEP DIVE",
    accentColor: "#FFC72C",
    icon: `<g stroke="#FFC72C" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M360 240v-40h30v40M390 240v-65h30v65M420 240v-25h30v25" />
      <circle cx="405" cy="155" r="8" fill="#FFC72C" />
      <path d="M340 240h130" />
    </g>`,
  },
  {
    filename: "iot-air-quality-mesh.svg",
    title: "RESILIENT IOT MESH",
    subtitle: "Real-time Telemetry for Local Schools",
    badge: "HUMANITARIAN SIGHT",
    accentColor: "#78BE20",
    icon: `<g stroke="#78BE20" stroke-width="3" fill="none" stroke-linecap="round">
      <circle cx="350" cy="170" r="10" />
      <circle cx="450" cy="170" r="10" />
      <circle cx="400" cy="225" r="10" />
      <path d="M358 175l35 44M442 175l-35 44M360 170h80" />
      <circle cx="400" cy="170" r="4" fill="#78BE20" />
    </g>`,
  },
  {
    filename: "wie-stem-horizons.svg",
    title: "WOMEN IN STEM",
    subtitle: "Equal Engineering Horizons at NCIT",
    badge: "COMMUNITY PERSPECTIVE",
    accentColor: "#FFC72C",
    icon: `<g stroke="#FFC72C" stroke-width="3" fill="none" stroke-linecap="round">
      <circle cx="400" cy="180" r="32" />
      <path d="M400 212v45M380 235h40" />
      <path d="M350 250c0-20 25-30 50-30s50 10 50 30" />
    </g>`,
  },
  {
    filename: "ieee-standards-networking.svg",
    title: "DEMISTIFYING STANDARDS",
    subtitle: "Why 802.11 & 802.3 Matter in Modern Tech",
    badge: "STANDARDS & PROTOCOLS",
    accentColor: "#00B5E2",
    icon: `<g stroke="#00B5E2" stroke-width="3" fill="none" stroke-linecap="round">
      <rect x="345" y="160" width="110" height="70" rx="8" />
      <path d="M375 195h50M400 170v50" />
      <circle cx="360" cy="175" r="4" fill="#00B5E2" />
      <circle cx="440" cy="175" r="4" fill="#00B5E2" />
    </g>`,
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function generateSvg(item: {
  title: string;
  subtitle: string;
  badge: string;
  accentColor: string;
  icon: string;
}) {
  const safeBadge = escapeXml(item.badge);
  const safeTitle = escapeXml(item.title);
  const safeSubtitle = escapeXml(item.subtitle);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#001833" />
      <stop offset="60%" stop-color="#002855" />
      <stop offset="100%" stop-color="#004b75" />
    </linearGradient>
    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1" />
    </pattern>
    <linearGradient id="accentGlow" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${item.accentColor}" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#00629B" stop-opacity="0.2" />
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="800" height="450" fill="url(#bgGrad)" />
  <rect width="800" height="450" fill="url(#grid)" />

  <!-- IEEE Watermark Diamond Kite -->
  <g transform="translate(620, 220) scale(0.65)" opacity="0.12" stroke="#ffffff" stroke-width="4" fill="none">
    <polygon points="100,0 200,100 100,200 0,100" />
    <path d="M100,25 L100,175 M25,100 L175,100" />
    <circle cx="100" cy="100" r="45" />
  </g>

  <!-- Top Brand Tag -->
  <g transform="translate(60, 50)">
    <text font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#00B5E2" letter-spacing="2">IEEE NCIT STUDENT BRANCH • STB98471</text>
    <rect y="16" width="40" height="3" fill="${item.accentColor}" rx="1.5" />
  </g>

  <!-- Central Themed Icon -->
  <g transform="translate(0, 10)">
    ${item.icon}
  </g>

  <!-- Content Overlay -->
  <g transform="translate(60, 310)">
    <!-- Badge -->
    <rect width="${Math.max(120, item.badge.length * 9 + 24)}" height="24" rx="4" fill="rgba(0, 181, 226, 0.15)" stroke="${item.accentColor}" stroke-opacity="0.4" />
    <text x="12" y="16" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="${item.accentColor}" letter-spacing="1.5">${safeBadge}</text>

    <!-- Main Title -->
    <text y="54" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Montserrat, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF" letter-spacing="-0.5">${safeTitle}</text>

    <!-- Subtitle -->
    <text y="82" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="400" fill="#E2E8F0">${safeSubtitle}</text>
  </g>
</svg>`;
}

// Generate Events Banners
for (const b of eventsBanners) {
  const svg = generateSvg(b);
  writeFileSync(join(process.cwd(), "public/images/events", b.filename), svg, "utf-8");
  console.log(`Generated: public/images/events/${b.filename}`);
}

// Generate Blog Banners
for (const b of blogBanners) {
  const svg = generateSvg(b);
  writeFileSync(join(process.cwd(), "public/images/blog", b.filename), svg, "utf-8");
  console.log(`Generated: public/images/blog/${b.filename}`);
}

console.log("All banner SVGs generated successfully!");
