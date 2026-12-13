// Generates crisp, unique, offline-safe SVG product & category illustrations
// so every single product and category has distinct, high-contrast artwork that never 404s.

type ArtTheme = {
  bg1: string;
  bg2: string;
  accent: string;
  shape: 'fruit' | 'dairy' | 'grain' | 'snack' | 'drink' | 'bakery' | 'care' | 'home' | 'baby' | 'instant' | 'coffee' | 'pet';
  badge?: string;
};

function renderShape(shape: ArtTheme['shape'], accent: string): string {
  switch (shape) {
    case 'fruit':
      return `
        <circle cx="150" cy="148" r="56" fill="${accent}" opacity="0.92"/>
        <circle cx="134" cy="132" r="14" fill="#ffffff" opacity="0.28"/>
        <path d="M150 92 C152 72, 174 64, 184 74 C172 86, 158 92, 150 92Z" fill="#16a34a"/>
        <path d="M148 94 C146 78, 138 72, 132 70" stroke="#78350f" stroke-width="5" stroke-linecap="round" fill="none"/>
      `;
    case 'dairy':
      return `
        <rect x="112" y="84" width="76" height="122" rx="14" fill="#ffffff" opacity="0.95"/>
        <path d="M112 104 L150 74 L188 104 Z" fill="${accent}" opacity="0.85"/>
        <rect x="124" y="128" width="52" height="44" rx="10" fill="${accent}" opacity="0.22"/>
        <circle cx="150" cy="150" r="14" fill="${accent}"/>
      `;
    case 'grain':
      return `
        <rect x="102" y="92" width="96" height="114" rx="18" fill="#fef3c7" opacity="0.96"/>
        <rect x="112" y="106" width="76" height="68" rx="12" fill="${accent}" opacity="0.88"/>
        <circle cx="150" cy="140" r="16" fill="#ffffff" opacity="0.85"/>
        <path d="M126 92 C126 78, 174 78, 174 92" stroke="${accent}" stroke-width="6" fill="none"/>
      `;
    case 'snack':
      return `
        <rect x="104" y="82" width="92" height="126" rx="16" fill="${accent}" opacity="0.95"/>
        <path d="M104 114 Q150 132 196 114 L196 168 Q150 184 104 168 Z" fill="#ffffff" opacity="0.24"/>
        <circle cx="150" cy="142" r="24" fill="#fef08a" opacity="0.92"/>
        <circle cx="144" cy="138" r="6" fill="${accent}" opacity="0.5"/>
      `;
    case 'drink':
      return `
        <rect x="122" y="94" width="56" height="114" rx="14" fill="${accent}" opacity="0.92"/>
        <rect x="136" y="72" width="28" height="22" rx="6" fill="#e2e8f0"/>
        <rect x="122" y="132" width="56" height="34" fill="#ffffff" opacity="0.32"/>
        <circle cx="140" cy="118" r="5" fill="#ffffff" opacity="0.55"/>
        <circle cx="160" cy="178" r="7" fill="#ffffff" opacity="0.4"/>
      `;
    case 'bakery':
      return `
        <path d="M96 150 C96 102, 204 102, 204 150 L196 190 C196 198, 104 198, 104 190 Z" fill="${accent}" opacity="0.94"/>
        <path d="M122 126 L138 142 M148 120 L164 136 M172 128 L184 140" stroke="#fef3c7" stroke-width="5" stroke-linecap="round"/>
      `;
    case 'care':
      return `
        <rect x="118" y="102" width="64" height="104" rx="18" fill="#ffffff" opacity="0.95"/>
        <rect x="138" y="80" width="24" height="22" rx="5" fill="${accent}"/>
        <path d="M138 80 L166 74" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="150" cy="152" r="20" fill="${accent}" opacity="0.25"/>
        <path d="M150 138 C160 148, 160 164, 150 168 C140 164, 140 148, 150 138Z" fill="${accent}"/>
      `;
    case 'home':
      return `
        <path d="M120 96 L180 96 L192 200 L108 200 Z" fill="${accent}" opacity="0.9"/>
        <rect x="136" y="76" width="28" height="20" rx="6" fill="#ffffff" opacity="0.9"/>
        <circle cx="150" cy="148" r="22" fill="#ffffff" opacity="0.88"/>
        <path d="M142 148 L148 154 L160 140" stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      `;
    case 'baby':
      return `
        <circle cx="150" cy="144" r="52" fill="#ffffff" opacity="0.94"/>
        <circle cx="150" cy="144" r="36" fill="${accent}" opacity="0.25"/>
        <path d="M134 140 Q150 162 166 140" stroke="${accent}" stroke-width="6" stroke-linecap="round" fill="none"/>
        <circle cx="136" cy="128" r="5" fill="${accent}"/>
        <circle cx="164" cy="128" r="5" fill="${accent}"/>
      `;
    case 'instant':
      return `
        <path d="M100 132 L200 132 L184 196 L116 196 Z" fill="${accent}" opacity="0.94"/>
        <path d="M114 114 Q124 98 118 86 M150 112 Q160 94 152 82 M182 114 Q192 98 186 86" stroke="#ffffff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.78"/>
        <rect x="116" y="148" width="68" height="22" rx="8" fill="#ffffff" opacity="0.28"/>
      `;
    case 'coffee':
      return `
        <rect x="110" y="114" width="70" height="76" rx="16" fill="#ffffff" opacity="0.95"/>
        <path d="M180 128 C202 128, 202 164, 180 164" stroke="#ffffff" stroke-width="8" fill="none"/>
        <ellipse cx="145" cy="118" rx="30" ry="8" fill="${accent}"/>
        <path d="M132 96 Q140 82 134 72 M156 96 Q164 82 158 72" stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/>
      `;
    case 'pet':
      return `
        <circle cx="150" cy="158" r="28" fill="${accent}" opacity="0.92"/>
        <circle cx="122" cy="124" r="12" fill="${accent}" opacity="0.92"/>
        <circle cx="142" cy="112" r="12" fill="${accent}" opacity="0.92"/>
        <circle cx="162" cy="112" r="12" fill="${accent}" opacity="0.92"/>
        <circle cx="180" cy="124" r="12" fill="${accent}" opacity="0.92"/>
      `;
  }
}

export function createProductSvg(label: string, theme: ArtTheme): string {
  const safeLabel = label
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .slice(0, 20);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260" width="300" height="260">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${theme.bg1}"/>
        <stop offset="100%" stop-color="${theme.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="300" height="260" rx="28" fill="url(#g)"/>
    <circle cx="248" cy="46" r="46" fill="#ffffff" opacity="0.18"/>
    <circle cx="48" cy="222" r="40" fill="#ffffff" opacity="0.14"/>
    ${renderShape(theme.shape, theme.accent)}
    <rect x="24" y="214" width="252" height="30" rx="15" fill="#0f172a" opacity="0.18"/>
    <text x="150" y="234" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">${safeLabel}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
