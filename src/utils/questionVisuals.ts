/**
 * Generator Visual Ilustrasi SVG Akurat untuk Soal Bahasa Indonesia Kelas 1 (Lingkup Materi: Bunyi Apa)
 * Menghasilkan Data URI SVG yang jernih, ramah anak, tanpa membocorkan kunci jawaban,
 * serta kompatibel dengan rendering browser dan ekspor PDF/Canvas.
 */

function toSvgDataUri(width: number, height: number, innerSvg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${innerSvg}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Helper: Bola Warna-warni
function drawBall(cx: number, cy: number, r = 28): string {
  return `<g transform="translate(${cx},${cy})">
    <circle cx="0" cy="0" r="${r}" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2.2"/>
    <path d="M-${r * 0.7},-${r * 0.7} Q0,0 ${r * 0.7},${r * 0.7}" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-${r * 0.7},${r * 0.7} Q0,0 ${r * 0.7},-${r * 0.7}" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="-${r * 0.3}" cy="-${r * 0.35}" r="${r * 0.18}" fill="#93c5fd" opacity="0.75"/>
  </g>`;
}

// Helper: Buku
function drawBook(cx: number, cy: number, scale = 1): string {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <rect x="-26" y="-20" width="52" height="40" rx="5" fill="#2563eb" stroke="#1e3a8a" stroke-width="2"/>
    <rect x="-26" y="-20" width="11" height="40" rx="3" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2"/>
    <rect x="-10" y="-13" width="29" height="10" rx="2" fill="#fde047"/>
    <line x1="-10" y1="5" x2="18" y2="5" stroke="#bfdbfe" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="-10" y1="12" x2="13" y2="12" stroke="#bfdbfe" stroke-width="2.5" stroke-linecap="round"/>
  </g>`;
}

// Helper: Apel Merah
function drawApple(cx: number, cy: number, scale = 1): string {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <path d="M0,-14 C2,-20 8,-22 10,-18 C6,-15 3,-14 0,-14 Z" fill="#16a34a"/>
    <path d="M0,-14 L0,-20" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-14,-4 C-18,-15 -4,-18 0,-11 C4,-18 18,-15 14,-4 C16,10 7,18 0,16 C-7,18 -16,10 -14,-4 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="1.8"/>
    <ellipse cx="-6" cy="-4" rx="3" ry="5" fill="#fca5a5" opacity="0.65" transform="rotate(-15 -6 -4)"/>
  </g>`;
}

// Helper: Kucing Lucu
function drawCat(cx: number, cy: number, scale = 1): string {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <!-- Telinga -->
    <polygon points="-24,-14 -18,-36 -4,-20" fill="#fb923c" stroke="#c2410c" stroke-width="2"/>
    <polygon points="24,-14 18,-36 4,-20" fill="#fb923c" stroke="#c2410c" stroke-width="2"/>
    <polygon points="-20,-16 -16,-29 -8,-20" fill="#fed7aa"/>
    <polygon points="20,-16 16,-29 8,-20" fill="#fed7aa"/>
    <!-- Kepala -->
    <ellipse cx="0" cy="0" rx="26" ry="22" fill="#fdba74" stroke="#c2410c" stroke-width="2"/>
    <!-- Mata -->
    <circle cx="-10" cy="-4" r="3.5" fill="#0f172a"/>
    <circle cx="10" cy="-4" r="3.5" fill="#0f172a"/>
    <circle cx="-9" cy="-5" r="1.2" fill="#ffffff"/>
    <circle cx="11" cy="-5" r="1.2" fill="#ffffff"/>
    <!-- Hidung & Mulut -->
    <polygon points="-3,3 3,3 0,7" fill="#e11d48"/>
    <path d="M0,7 Q-5,12 -9,9 M0,7 Q5,12 9,9" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
    <!-- Kumis -->
    <line x1="-15" y1="2" x2="-30" y2="0" stroke="#7c2d12" stroke-width="1.5"/>
    <line x1="-15" y1="6" x2="-30" y2="8" stroke="#7c2d12" stroke-width="1.5"/>
    <line x1="15" y1="2" x2="30" y2="0" stroke="#7c2d12" stroke-width="1.5"/>
    <line x1="15" y1="6" x2="30" y2="8" stroke="#7c2d12" stroke-width="1.5"/>
  </g>`;
}

// Helper: Ayam Jantan
function drawRooster(cx: number, cy: number, scale = 1): string {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <!-- Jengger merah -->
    <path d="M-8,-22 C-10,-32 -2,-34 0,-27 C2,-34 10,-32 10,-22 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="1.5"/>
    <!-- Badan -->
    <ellipse cx="4" cy="10" rx="22" ry="17" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
    <!-- Ekor -->
    <path d="M22,5 C34,-10 38,0 26,12 C36,4 40,14 25,18" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>
    <!-- Kepala -->
    <circle cx="-10" cy="-10" r="13" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
    <!-- Paruh -->
    <polygon points="-22,-11 -32,-7 -22,-3" fill="#f97316" stroke="#c2410c" stroke-width="1.2"/>
    <!-- Pial merah -->
    <circle cx="-18" cy="1" r="4" fill="#ef4444"/>
    <!-- Mata -->
    <circle cx="-14" cy="-13" r="2.5" fill="#0f172a"/>
    <!-- Kaki -->
    <line x1="-2" y1="26" x2="-2" y2="35" stroke="#ea580c" stroke-width="2.5"/>
    <line x1="8" y1="26" x2="8" y2="35" stroke="#ea580c" stroke-width="2.5"/>
  </g>`;
}

// Helper: Jam Dinding
function drawClock(cx: number, cy: number, r = 28): string {
  return `<g transform="translate(${cx},${cy})">
    <circle cx="0" cy="0" r="${r}" fill="#ffffff" stroke="#2563eb" stroke-width="3.5"/>
    <circle cx="0" cy="-${r - 6}" r="2" fill="#334155"/>
    <circle cx="${r - 6}" cy="0" r="2" fill="#334155"/>
    <circle cx="0" cy="${r - 6}" r="2" fill="#334155"/>
    <circle cx="-${r - 6}" cy="0" r="2" fill="#334155"/>
    <line x1="0" y1="0" x2="0" y2="-${r * 0.55}" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round"/>
    <line x1="0" y1="0" x2="${r * 0.45}" y2="4" stroke="#e11d48" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="0" cy="0" r="3" fill="#0f172a"/>
  </g>`;
}

// Helper: Bel Sepeda
function drawBicycleBell(cx: number, cy: number, scale = 1): string {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <!-- Kubah bel -->
    <path d="M-24,6 A24,24 0 0,1 24,6 Z" fill="#facc15" stroke="#a16207" stroke-width="2.2"/>
    <rect x="-26" y="6" width="52" height="7" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/>
    <rect x="-8" y="13" width="16" height="10" rx="2" fill="#475569"/>
    <!-- Tuas pemukul -->
    <line x1="18" y1="10" x2="31" y2="16" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="17" r="4.5" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
    <!-- Kilau -->
    <path d="M-14,-8 A15,15 0 0,1 -3,-14" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
    <!-- Garis getaran bunyi -->
    <path d="M-30,-4 Q-35,-10 -30,-16" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
    <path d="M30,-4 Q35,-10 30,-16" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

// 1. Soal #1: Bola Memantul
export function getBouncingBallImage(): string {
  const inner = `
    <rect width="580" height="210" rx="18" fill="#eff6ff" stroke="#bfdbfe" stroke-width="3"/>
    <text x="290" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#1e3a8a">Perhatikan Gerakan Bola Memantul di Lantai</text>
    <!-- Lantai -->
    <rect x="45" y="165" width="490" height="12" rx="6" fill="#94a3b8"/>
    <!-- Lintasan pantul -->
    <path d="M120,115 Q175,35 230,138" fill="none" stroke="#60a5fa" stroke-width="3" stroke-dasharray="6,5"/>
    <path d="M230,138 Q295,40 360,138" fill="none" stroke="#60a5fa" stroke-width="3" stroke-dasharray="6,5"/>
    <path d="M360,138 Q420,55 470,110" fill="none" stroke="#60a5fa" stroke-width="3" stroke-dasharray="6,5"/>
    <!-- Bola di beberapa titik (dengan bola utama lebih jelas) -->
    <circle cx="120" cy="115" r="18" fill="#93c5fd" opacity="0.5"/>
    ${drawBall(230, 136, 26)}
    ${drawBall(360, 136, 26)}
    <!-- Garis getar di lantai -->
    <path d="M202,158 Q230,174 258,158" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M332,158 Q360,174 388,158" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
  `;
  return toSvgDataUri(580, 210, inner);
}

// 2. Soal #3: Bebek Berenang di Kolam
export function getDuckPondImage(): string {
  const inner = `
    <rect width="560" height="215" rx="18" fill="#ecfeff" stroke="#a5f3fc" stroke-width="3"/>
    <text x="280" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#155e75">Binatang Apakah Ini?</text>
    <!-- Kolam air -->
    <ellipse cx="280" cy="155" rx="205" ry="38" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/>
    <ellipse cx="280" cy="152" rx="165" ry="22" fill="#7dd3fc" opacity="0.5"/>
    <!-- Daun teratai -->
    <ellipse cx="145" cy="158" rx="26" ry="10" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
    <ellipse cx="420" cy="162" rx="22" ry="8" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
    <!-- Bebek kuning -->
    <g transform="translate(280, 118)">
      <!-- Badan -->
      <ellipse cx="10" cy="16" rx="44" ry="25" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/>
      <!-- Sayap -->
      <ellipse cx="16" cy="16" rx="24" ry="12" fill="#fde047" stroke="#ca8a04" stroke-width="1.8"/>
      <!-- Kepala -->
      <circle cx="-26" cy="-14" r="21" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/>
      <!-- Paruh oranye -->
      <path d="M-45,-16 L-64,-12 L-45,-6 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.8"/>
      <!-- Mata -->
      <circle cx="-32" cy="-19" r="3.5" fill="#0f172a"/>
      <circle cx="-31" cy="-20" r="1.2" fill="#ffffff"/>
    </g>
    <!-- Riak air -->
    <path d="M220,175 Q280,183 340,175" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
  `;
  return toSvgDataUri(560, 215, inner);
}

// 3. Soal #6: Mengetuk Pintu Kayu
export function getKnockingDoorImage(): string {
  const inner = `
    <rect width="560" height="220" rx="18" fill="#fffbeb" stroke="#fde68a" stroke-width="3"/>
    <text x="280" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#78350f">Kegiatan Bertamu ke Rumah Teman</text>
    <!-- Kusen & Pintu Kayu -->
    <rect x="205" y="44" width="130" height="162" rx="6" fill="#78350f"/>
    <rect x="215" y="52" width="110" height="152" rx="4" fill="#b45309" stroke="#78350f" stroke-width="2"/>
    <rect x="228" y="64" width="84" height="52" rx="4" fill="#d97706" stroke="#92400e" stroke-width="1.8"/>
    <rect x="228" y="130" width="84" height="56" rx="4" fill="#d97706" stroke="#92400e" stroke-width="1.8"/>
    <!-- Gagang pintu -->
    <circle cx="312" cy="124" r="6" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/>
    <!-- Tangan mengetuk -->
    <g transform="translate(175, 96)">
      <path d="M-40,15 L0,5 C10,2 14,14 6,20 L-32,32 Z" fill="#fed7aa" stroke="#c2410c" stroke-width="2"/>
      <circle cx="14" cy="4" r="9" fill="#fed7aa" stroke="#c2410c" stroke-width="2"/>
    </g>
    <!-- Garis ketukan di pintu -->
    <path d="M245,84 L262,76 M245,94 L265,94 M245,104 L262,112" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/>
  `;
  return toSvgDataUri(560, 220, inner);
}

// 4. Soal #9: Jam Dinding & Bel Sepeda
export function getBellAndClockImage(): string {
  const inner = `
    <rect width="580" height="215" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
    <text x="290" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Perhatikan Dua Benda Penghasil Bunyi</text>
    <rect x="45" y="45" width="225" height="150" rx="14" fill="#eff6ff" stroke="#93c5fd" stroke-width="2"/>
    <rect x="310" y="45" width="225" height="150" rx="14" fill="#fefce8" stroke="#fde047" stroke-width="2"/>
    ${drawClock(157, 108, 36)}
    <text x="157" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">Jam Dinding</text>
    ${drawBicycleBell(422, 114, 1.2)}
    <text x="422" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#854d0e">Bel Sepeda</text>
  `;
  return toSvgDataUri(580, 215, inner);
}

// 5. Soal #11: Gambar Buku dengan Isian Suku Kata Awal "... - ku"
export function getBookPictureImage(): string {
  const inner = `
    <rect width="540" height="210" rx="18" fill="#eff6ff" stroke="#bfdbfe" stroke-width="3"/>
    <text x="270" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#1e3a8a">Lengkapi Nama Benda pada Gambar</text>
    <rect x="130" y="44" width="280" height="108" rx="16" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
    ${drawBook(270, 98, 1.55)}
    <rect x="175" y="162" width="80" height="34" rx="8" fill="#ffe4e6" stroke="#e11d48" stroke-width="2.2"/>
    <text x="215" y="185" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#be123c">?</text>
    <text x="272" y="185" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#0f172a">-</text>
    <rect x="290" y="162" width="80" height="34" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2.2"/>
    <text x="330" y="185" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#1e3a8a">ku</text>
  `;
  return toSvgDataUri(540, 210, inner);
}

// 6. Soal #14: Posisi Duduk Membaca (Gambar A Tegak vs Gambar B Membungkuk)
export function getReadingPostureImage(): string {
  const inner = `
    <rect width="620" height="225" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
    <text x="310" y="26" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#0f172a">Bandingkan Posisi Duduk Saat Membaca</text>
    <!-- Kotak A: Duduk Tegak -->
    <rect x="28" y="40" width="268" height="168" rx="14" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="2.2"/>
    <!-- Meja & Kursi A -->
    <rect x="165" y="128" width="90" height="8" rx="3" fill="#b45309"/>
    <rect x="200" y="136" width="8" height="40" fill="#78350f"/>
    <rect x="78" y="138" width="46" height="7" rx="3" fill="#475569"/>
    <rect x="78" y="100" width="7" height="76" rx="2" fill="#475569"/>
    <rect x="117" y="145" width="7" height="31" rx="2" fill="#475569"/>
    <!-- Anak Duduk Tegak -->
    <circle cx="115" cy="76" r="16" fill="#fed7aa" stroke="#9a3412" stroke-width="1.8"/>
    <path d="M99,74 A16,16 0 0,1 131,74" fill="#1e293b"/>
    <circle cx="122" cy="76" r="2.2" fill="#0f172a"/>
    <rect x="102" y="93" width="24" height="44" rx="8" fill="#3b82f6"/>
    <path d="M122,106 L168,120" stroke="#fed7aa" stroke-width="7" stroke-linecap="round"/>
    <!-- Buku di atas meja dengan jarak baik -->
    <polygon points="175,126 218,126 210,115 170,115" fill="#fef08a" stroke="#ca8a04" stroke-width="1.8"/>
    <text x="162" y="196" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#065f46">Gambar A</text>

    <!-- Kotak B: Membungkuk -->
    <rect x="324" y="40" width="268" height="168" rx="14" fill="#fff1f2" stroke="#fda4af" stroke-width="2.2"/>
    <!-- Meja & Kursi B -->
    <rect x="462" y="128" width="90" height="8" rx="3" fill="#b45309"/>
    <rect x="498" y="136" width="8" height="40" fill="#78350f"/>
    <rect x="374" y="138" width="46" height="7" rx="3" fill="#475569"/>
    <rect x="374" y="100" width="7" height="76" rx="2" fill="#475569"/>
    <rect x="413" y="145" width="7" height="31" rx="2" fill="#475569"/>
    <!-- Anak Membungkuk Dekat Buku -->
    <path d="M398,136 Q408,92 456,102" fill="none" stroke="#ef4444" stroke-width="22" stroke-linecap="round"/>
    <circle cx="472" cy="105" r="15" fill="#fed7aa" stroke="#9a3412" stroke-width="1.8"/>
    <path d="M457,102 A15,15 0 0,1 487,102" fill="#1e293b"/>
    <!-- Buku menempel dekat wajah -->
    <polygon points="472,126 518,126 510,117 466,117" fill="#fef08a" stroke="#ca8a04" stroke-width="1.8"/>
    <text x="458" y="196" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#9f1239">Gambar B</text>
  `;
  return toSvgDataUri(620, 225, inner);
}

// 7. Soal #16 (PGK): 3 Sumber Bunyi (Drum, Peluit, Daun Gugur)
export function getLoudVsSoftSoundsImage(): string {
  const inner = `
    <rect width="600" height="210" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
    <text x="300" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Tiga Sumber Bunyi di Sekitar Kita</text>

    <!-- 1. Drum -->
    <rect x="28" y="44" width="168" height="146" rx="14" fill="#fef2f2" stroke="#fca5a5" stroke-width="2"/>
    <g transform="translate(112, 102)">
      <rect x="-32" y="-14" width="64" height="38" rx="4" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
      <ellipse cx="0" cy="-14" rx="32" ry="10" fill="#fef08a" stroke="#991b1b" stroke-width="2"/>
      <line x1="-22" y1="-6" x2="-10" y2="22" stroke="#fde047" stroke-width="2.5"/>
      <line x1="-10" y1="22" x2="2" y2="-4" stroke="#fde047" stroke-width="2.5"/>
      <line x1="2" y1="-4" x2="14" y2="22" stroke="#fde047" stroke-width="2.5"/>
      <line x1="14" y1="22" x2="26" y2="-6" stroke="#fde047" stroke-width="2.5"/>
      <line x1="-28" y1="-30" x2="-4" y2="-15" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
      <circle cx="-4" cy="-15" r="4" fill="#fbbf24"/>
    </g>
    <text x="112" y="174" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#991b1b">1. Drum</text>

    <!-- 2. Peluit -->
    <rect x="216" y="44" width="168" height="146" rx="14" fill="#eff6ff" stroke="#93c5fd" stroke-width="2"/>
    <g transform="translate(300, 106)">
      <circle cx="-6" cy="4" r="20" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.2"/>
      <rect x="6" y="-12" width="26" height="14" rx="3" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.2"/>
      <circle cx="-6" cy="4" r="7" fill="#1e3a8a"/>
      <circle cx="-26" cy="-12" r="5" fill="none" stroke="#64748b" stroke-width="2.2"/>
    </g>
    <text x="300" y="174" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">2. Peluit</text>

    <!-- 3. Daun Gugur -->
    <rect x="404" y="44" width="168" height="146" rx="14" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="2"/>
    <g transform="translate(488, 104)">
      <path d="M-20,10 C-18,-18 16,-24 24,-14 C22,12 -4,24 -20,10 Z" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
      <path d="M-24,14 L18,-10" fill="none" stroke="#166534" stroke-width="2" stroke-linecap="round"/>
      <path d="M-8,-20 Q-16,-30 -6,-36" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3,3"/>
    </g>
    <text x="488" y="174" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#065f46">3. Daun Gugur</text>
  `;
  return toSvgDataUri(600, 210, inner);
}

// 8. Soal #18 (PGK): Gambar Bola, Buku, dan Apel
export function getBObjectsVsAppleImage(): string {
  const inner = `
    <rect width="600" height="210" rx="18" fill="#fdf4ff" stroke="#f0abfc" stroke-width="3"/>
    <text x="300" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#701a75">Kenali Nama Benda dan Huruf Awalnya</text>

    <rect x="28" y="44" width="168" height="146" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    ${drawBall(112, 102, 30)}
    <text x="112" y="174" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f172a">Gambar 1: Bola</text>

    <rect x="216" y="44" width="168" height="146" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    ${drawBook(300, 104, 1.3)}
    <text x="300" y="174" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f172a">Gambar 2: Buku</text>

    <rect x="404" y="44" width="168" height="146" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    ${drawApple(488, 105, 1.8)}
    <text x="488" y="174" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f172a">Gambar 3: Apel</text>
  `;
  return toSvgDataUri(600, 210, inner);
}

// 9. Soal #19 (PGK Kategori): Kucing, Ayam Jantan, Jam Dinding
export function getAnimalAndClockSoundsImage(): string {
  const inner = `
    <rect width="600" height="215" rx="18" fill="#fffbeb" stroke="#fde68a" stroke-width="3"/>
    <text x="300" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#78350f">Kenali Bunyi Setiap Gambar Berikut</text>

    <rect x="28" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#fdba74" stroke-width="2"/>
    ${drawCat(112, 110, 1.1)}
    <text x="112" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#9a3412">Kucing</text>

    <rect x="216" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#fde047" stroke-width="2"/>
    ${drawRooster(300, 106, 1.15)}
    <text x="300" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#854d0e">Ayam Jantan</text>

    <rect x="404" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
    ${drawClock(488, 105, 34)}
    <text x="488" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Jam Dinding</text>
  `;
  return toSvgDataUri(600, 215, inner);
}

// 10. Soal #22 (PGK Kategori): Baju, Bintang, Buku
export function getSyllableCardsBImage(): string {
  const inner = `
    <rect width="600" height="215" rx="18" fill="#eff6ff" stroke="#bfdbfe" stroke-width="3"/>
    <text x="300" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#1e3a8a">Perhatikan Kartu Benda Huruf Awal B</text>

    <!-- 1. Baju -->
    <rect x="28" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
    <g transform="translate(112, 104)">
      <path d="M-14,-24 L-34,-12 L-26,4 L-16,-2 L-16,28 L16,28 L16,-2 L26,4 L34,-12 L14,-24 Q0,-16 -14,-24 Z" fill="#10b981" stroke="#047857" stroke-width="2"/>
    </g>
    <text x="112" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#065f46">Baju</text>

    <!-- 2. Bintang -->
    <rect x="216" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#fde047" stroke-width="2"/>
    <polygon points="300,66 310,92 338,92 315,108 324,135 300,119 276,135 285,108 262,92 290,92" fill="#facc15" stroke="#ca8a04" stroke-width="2.2" stroke-linejoin="round"/>
    <text x="300" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#854d0e">Bintang</text>

    <!-- 3. Buku -->
    <rect x="404" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
    ${drawBook(488, 104, 1.3)}
    <text x="488" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">Buku</text>
  `;
  return toSvgDataUri(600, 215, inner);
}

// 11. Soal #26 (PGK Kategori): Hujan, Kucing, dan Bel Sepeda
export function getNatureVsManMadeSoundsImage(): string {
  const inner = `
    <rect width="600" height="215" rx="18" fill="#f0fdf4" stroke="#bbf7d0" stroke-width="3"/>
    <text x="300" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#14532d">Sumber Bunyi Alam dan Bunyi Buatan</text>

    <!-- 1. Hujan -->
    <rect x="28" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
    <g transform="translate(112, 95)">
      <path d="M-24,8 C-34,8 -38,-8 -24,-12 C-20,-26 4,-28 12,-14 C28,-16 36,8 20,8 Z" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
      <line x1="-18" y1="16" x2="-22" y2="28" stroke="#2563eb" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="0" y1="16" x2="-4" y2="28" stroke="#2563eb" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="18" y1="16" x2="14" y2="28" stroke="#2563eb" stroke-width="2.8" stroke-linecap="round"/>
    </g>
    <text x="112" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Hujan</text>

    <!-- 2. Kucing -->
    <rect x="216" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#fdba74" stroke-width="2"/>
    ${drawCat(300, 108, 1.05)}
    <text x="300" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#9a3412">Kucing</text>

    <!-- 3. Bel Sepeda -->
    <rect x="404" y="44" width="168" height="150" rx="14" fill="#ffffff" stroke="#fde047" stroke-width="2"/>
    ${drawBicycleBell(488, 106, 1.1)}
    <text x="488" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#854d0e">Bel Sepeda</text>
  `;
  return toSvgDataUri(600, 215, inner);
}
