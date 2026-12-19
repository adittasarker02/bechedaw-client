// Generates the flat illustrations used by the demo listings and categories.
// Replace them with real photos by uploading from the seller dashboard.
import { writeFileSync, mkdirSync } from "node:fs";

const OUT = new URL("../public/products/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const ink = "#1c2340";
const frame = (bg, floor, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img">
<rect width="800" height="600" fill="${bg}"/><ellipse cx="400" cy="500" rx="270" ry="26" fill="${floor}" opacity=".55"/>${body}</svg>`;

const draw = {
  phone: (c) => `<rect x="300" y="110" width="200" height="380" rx="34" fill="${ink}"/><rect x="314" y="128" width="172" height="344" rx="22" fill="${c}"/><circle cx="400" cy="146" r="6" fill="${ink}"/><rect x="340" y="200" width="120" height="14" rx="7" fill="#fff" opacity=".5"/><rect x="340" y="228" width="80" height="14" rx="7" fill="#fff" opacity=".35"/>`,
  laptop: (c) => `<rect x="200" y="150" width="400" height="260" rx="16" fill="${ink}"/><rect x="216" y="166" width="368" height="228" rx="8" fill="${c}"/><path d="M150 420h500l-30 40H180z" fill="#9aa3b8"/><rect x="340" y="420" width="120" height="8" rx="4" fill="#6d7691"/><rect x="250" y="210" width="160" height="14" rx="7" fill="#fff" opacity=".5"/>`,
  sofa: (c) => `<rect x="170" y="230" width="460" height="150" rx="40" fill="${c}"/><rect x="130" y="300" width="100" height="140" rx="36" fill="${c}"/><rect x="570" y="300" width="100" height="140" rx="36" fill="${c}"/><rect x="190" y="340" width="420" height="100" rx="24" fill="#fff" opacity=".28"/><rect x="190" y="440" width="24" height="40" fill="${ink}"/><rect x="586" y="440" width="24" height="40" fill="${ink}"/>`,
  bike: (c) => `<circle cx="250" cy="400" r="95" fill="none" stroke="${ink}" stroke-width="14"/><circle cx="550" cy="400" r="95" fill="none" stroke="${ink}" stroke-width="14"/><path d="M250 400L340 250h150L550 400M340 250l90 150h-180M490 250l-20-50h60" fill="none" stroke="${c}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><rect x="310" y="226" width="70" height="18" rx="9" fill="${ink}"/>`,
  moto: (c) => `<circle cx="230" cy="420" r="80" fill="none" stroke="${ink}" stroke-width="22"/><circle cx="570" cy="420" r="80" fill="none" stroke="${ink}" stroke-width="22"/><path d="M230 420l90-130h150l100 130M320 290l-30-60h-50M470 290l40-90h50" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M300 300h190l-30 80H330z" fill="${c}"/><rect x="330" y="262" width="140" height="30" rx="14" fill="${ink}"/>`,
  car: (c) => `<path d="M130 400l40-110q10-30 50-30h300q40 0 60 30l60 70q20 10 20 40v20H130z" fill="${c}"/><path d="M230 280h160v70H190zM410 280h120l50 70H410z" fill="#fff" opacity=".7"/><circle cx="260" cy="430" r="52" fill="${ink}"/><circle cx="260" cy="430" r="22" fill="#cfd5e6"/><circle cx="560" cy="430" r="52" fill="${ink}"/><circle cx="560" cy="430" r="22" fill="#cfd5e6"/>`,
  book: (c) => `<rect x="250" y="130" width="300" height="360" rx="14" fill="${c}"/><rect x="250" y="130" width="34" height="360" rx="10" fill="${ink}" opacity=".35"/><rect x="320" y="200" width="170" height="20" rx="10" fill="#fff" opacity=".85"/><rect x="320" y="240" width="120" height="14" rx="7" fill="#fff" opacity=".55"/><circle cx="400" cy="380" r="46" fill="#fff" opacity=".3"/>`,
  books: (c) => `<rect x="190" y="360" width="420" height="64" rx="10" fill="${c}"/><rect x="220" y="290" width="360" height="64" rx="10" fill="${ink}"/><rect x="170" y="220" width="400" height="64" rx="10" fill="#e8b92e"/><rect x="200" y="238" width="140" height="12" rx="6" fill="#fff" opacity=".7"/><rect x="240" y="380" width="160" height="12" rx="6" fill="#fff" opacity=".7"/>`,
  jacket: (c) => `<path d="M300 130l-130 90 30 190 70-20v110h260V390l70 20 30-190-130-90-50 40h-100z" fill="${c}"/><path d="M400 170v350" stroke="${ink}" stroke-width="8"/><path d="M300 130l100 90 100-90" fill="none" stroke="${ink}" stroke-width="10" opacity=".4"/><rect x="310" y="380" width="60" height="14" rx="7" fill="${ink}" opacity=".4"/>`,
  shoe: (c) => `<path d="M160 400v-90q0-30 30-34l120-18 60 56h120q70 0 110 40 30 30 0 50H190q-30 0-30-4z" fill="${c}"/><path d="M160 430h500q40 0 40 30H160z" fill="#fff"/><path d="M320 262l30 40M370 270l30 40M420 290l30 30" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`,
  fridge: (c) => `<rect x="260" y="80" width="280" height="440" rx="22" fill="${c}"/><rect x="260" y="250" width="280" height="8" fill="${ink}" opacity=".35"/><rect x="498" y="140" width="12" height="70" rx="6" fill="${ink}"/><rect x="498" y="300" width="12" height="120" rx="6" fill="${ink}"/><rect x="280" y="100" width="190" height="14" rx="7" fill="#fff" opacity=".4"/>`,
  washer: (c) => `<rect x="250" y="90" width="300" height="420" rx="24" fill="${c}"/><circle cx="400" cy="320" r="104" fill="${ink}"/><circle cx="400" cy="320" r="78" fill="#9ed0ea"/><circle cx="380" cy="300" r="26" fill="#fff" opacity=".35"/><circle cx="300" cy="140" r="16" fill="${ink}"/><rect x="340" y="132" width="150" height="16" rx="8" fill="#fff" opacity=".6"/>`,
  tv: (c) => `<rect x="130" y="130" width="540" height="320" rx="16" fill="${ink}"/><rect x="146" y="146" width="508" height="288" rx="6" fill="${c}"/><path d="M330 460h140l30 40H300z" fill="#9aa3b8"/><path d="M146 380l180-130 140 100 80-60 108 70v74H146z" fill="#fff" opacity=".28"/>`,
  camera: (c) => `<rect x="170" y="200" width="460" height="270" rx="34" fill="${c}"/><rect x="290" y="160" width="140" height="56" rx="14" fill="${ink}"/><circle cx="400" cy="340" r="104" fill="${ink}"/><circle cx="400" cy="340" r="72" fill="#7fa7c9"/><circle cx="376" cy="316" r="22" fill="#fff" opacity=".45"/><circle cx="570" cy="244" r="14" fill="#fff" opacity=".8"/>`,
  headphones: (c) => `<path d="M230 360v-80q0-130 170-130t170 130v80" fill="none" stroke="${ink}" stroke-width="26" stroke-linecap="round"/><rect x="190" y="320" width="90" height="160" rx="36" fill="${c}"/><rect x="520" y="320" width="90" height="160" rx="36" fill="${c}"/>`,
  watch: (c) => `<rect x="340" y="60" width="120" height="140" fill="${ink}"/><rect x="340" y="400" width="120" height="140" fill="${ink}"/><rect x="270" y="180" width="260" height="240" rx="62" fill="${c}"/><rect x="290" y="200" width="220" height="200" rx="46" fill="${ink}"/><path d="M400 250v55l38 22" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  chair: (c) => `<rect x="290" y="100" width="220" height="230" rx="30" fill="${c}"/><rect x="260" y="320" width="280" height="60" rx="20" fill="${c}"/><rect x="290" y="380" width="22" height="130" fill="${ink}"/><rect x="488" y="380" width="22" height="130" fill="${ink}"/><rect x="320" y="150" width="160" height="14" rx="7" fill="#fff" opacity=".35"/>`,
  table: (c) => `<rect x="130" y="270" width="540" height="40" rx="14" fill="${c}"/><rect x="180" y="310" width="30" height="190" fill="${ink}"/><rect x="590" y="310" width="30" height="190" fill="${ink}"/><rect x="180" y="400" width="440" height="14" fill="${ink}" opacity=".5"/>`,
  wardrobe: (c) => `<rect x="210" y="80" width="380" height="430" rx="14" fill="${c}"/><rect x="396" y="90" width="8" height="410" fill="${ink}" opacity=".4"/><rect x="368" y="270" width="12" height="70" rx="6" fill="${ink}"/><rect x="420" y="270" width="12" height="70" rx="6" fill="${ink}"/><rect x="230" y="110" width="150" height="150" rx="8" fill="#fff" opacity=".18"/><rect x="420" y="110" width="150" height="150" rx="8" fill="#fff" opacity=".18"/>`,
  guitar: (c) => `<path d="M420 360q-80-40-130 0t0 90 130 30 90-60q10-30-10-50l190-220-26-26-190 210q-30-10-54 26z" fill="${c}"/><circle cx="360" cy="410" r="30" fill="${ink}"/><rect x="560" y="120" width="140" height="22" rx="8" transform="rotate(-45 600 130)" fill="${ink}"/>`,
  ball: (c) => `<circle cx="400" cy="320" r="170" fill="${c}"/><path d="M400 150v340M230 320h340M280 200q120 120 0 240M520 200q-120 120 0 240" stroke="${ink}" stroke-width="10" fill="none"/>`,
  stroller: (c) => `<path d="M200 220h340q0 130-130 150H200z" fill="${c}"/><path d="M540 220q60 0 70-90h40M310 370l-60 110M410 370l60 110" stroke="${ink}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="240" cy="500" r="34" fill="${ink}"/><circle cx="480" cy="500" r="34" fill="${ink}"/>`,
  fan: (c) => `<circle cx="400" cy="230" r="150" fill="none" stroke="${ink}" stroke-width="12"/><path d="M400 230q-40-110 30-120 40 40-30 120zM400 230q110-40 120 30-40 40-120-30zM400 230q40 110-30 120-40-40 30-120zM400 230q-110 40-120-30 40-40 120 30z" fill="${c}"/><circle cx="400" cy="230" r="22" fill="${ink}"/><rect x="388" y="380" width="24" height="110" fill="${ink}"/><rect x="300" y="490" width="200" height="22" rx="11" fill="${ink}"/>`,
  mixer: (c) => `<path d="M310 480h180l-10-250H320z" fill="${c}"/><path d="M300 230h200l-20-110H320z" fill="#fff" opacity=".7"/><rect x="330" y="150" width="140" height="14" rx="7" fill="${ink}" opacity=".25"/><circle cx="400" cy="360" r="30" fill="${ink}"/><rect x="340" y="480" width="120" height="30" rx="8" fill="${ink}"/>`,
};

// file, drawer, background, floor, object colour
const items = [
  ["iphone-13", "phone", "#dfe8f6", "#aebbd6", "#2f6bd8"],
  ["samsung-a54", "phone", "#e8f1e4", "#b7cdb0", "#2fa57a"],
  ["redmi-note", "phone", "#f4e6e1", "#dcbcb1", "#d6492f"],
  ["thinkpad", "laptop", "#e6e9f2", "#b8bfd6", "#4f5d94"],
  ["macbook", "laptop", "#eceae6", "#c9c5bb", "#9aa3b8"],
  ["dell-monitor", "tv", "#e4ecf0", "#b5c7d1", "#38709a"],
  ["canon-dslr", "camera", "#f2e9d9", "#d9c8a4", "#d9a21b"],
  ["sony-headphones", "headphones", "#e9e4f2", "#c4b9dc", "#6b4fb3"],
  ["smartwatch", "watch", "#e1efec", "#aacdc6", "#1f8a76"],
  ["sofa-set", "sofa", "#f1e7e0", "#d8c3b6", "#2a7f78"],
  ["office-chair", "chair", "#e8eaef", "#c2c7d4", "#34406e"],
  ["wardrobe", "wardrobe", "#efe8dc", "#d4c6a8", "#a87846"],
  ["dining-table", "table", "#f0e9dd", "#d6c7aa", "#b3793e"],
  ["study-table", "table", "#e6eee6", "#b9cdb9", "#5c8a5c"],
  ["bicycle", "bike", "#e7f0e3", "#b8d1b0", "#e0a31f"],
  ["honda-bike", "moto", "#f2e4e4", "#d9b8b8", "#c93a3a"],
  ["toyota-axio", "car", "#e4e9f2", "#b6c1d8", "#c9d1e0"],
  ["textbooks", "books", "#f4ecd9", "#dccb9d", "#2f6bd8"],
  ["novel", "book", "#efe4e8", "#d5b9c3", "#8c2f4f"],
  ["leather-jacket", "jacket", "#ece6e0", "#cbbfb2", "#4a3a30"],
  ["denim-jacket", "jacket", "#e2eaf4", "#b2c4de", "#3f66a3"],
  ["running-shoes", "shoe", "#f4e8dc", "#dcc3a6", "#e0592f"],
  ["fridge", "fridge", "#e5eef0", "#b3ccd1", "#cfd9e6"],
  ["washing-machine", "washer", "#ebeaf2", "#c3c0d9", "#e3e8f0"],
  ["ceiling-fan", "fan", "#f1ede0", "#d7cfa8", "#7b8fb5"],
  ["blender", "mixer", "#f2e6e0", "#dbc0b4", "#d9482f"],
  ["acoustic-guitar", "guitar", "#f1e6d4", "#d8bf94", "#b5651d"],
  ["football", "ball", "#e4f0e6", "#b2d1b8", "#f3f3ee"],
  ["baby-stroller", "stroller", "#f2e4ee", "#dbb9cc", "#c25a8d"],
  ["tv-smart", "tv", "#e8e4f0", "#c1b8d6", "#5b4a9e"],
];

for (const [name, kind, bg, floor, color] of items) {
  writeFileSync(`${OUT}${name}.svg`, frame(bg, floor, draw[kind](color)));
}

const cats = [
  ["electronics", "phone", "#dfe8f6", "#aebbd6", "#2f6bd8"],
  ["furniture", "sofa", "#f1e7e0", "#d8c3b6", "#2a7f78"],
  ["vehicles", "moto", "#f2e4e4", "#d9b8b8", "#c93a3a"],
  ["books", "books", "#f4ecd9", "#dccb9d", "#2f6bd8"],
  ["fashion", "jacket", "#ece6e0", "#cbbfb2", "#4a3a30"],
  ["home-appliances", "fridge", "#e5eef0", "#b3ccd1", "#cfd9e6"],
  ["sports-hobbies", "guitar", "#f1e6d4", "#d8bf94", "#b5651d"],
  ["kids-baby", "stroller", "#f2e4ee", "#dbb9cc", "#c25a8d"],
];
for (const [name, kind, bg, floor, color] of cats) {
  writeFileSync(`${OUT}cat-${name}.svg`, frame(bg, floor, draw[kind](color)));
}
console.log(`wrote ${items.length + cats.length} images`);
