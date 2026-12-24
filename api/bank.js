
import { Resvg } from "@resvg/resvg-js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const fontFiles = [
  path.join(__dirname, "../fonts/Roboto-Regular.ttf"),
  path.join(__dirname, "../fonts/Roboto-Bold.ttf")
];

const esc = (v = "") => String(v).replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;"
}[c]));

const num = (v) => {
  const n = Number.parseInt(String(v ?? "0"), 10);
  return Number.isFinite(n) ? Math.max(0, Math.min(n, 999999)) : 0;
};

async function avatarData(url) {
  try {
    if (
      !url ||
      !/^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\//i.test(url)
    ) return "";

    const r = await fetch(url, {
      signal: AbortSignal.timeout(2500)
    });

    if (!r.ok) return "";

    const type = r.headers.get("content-type") || "image/png";

    if (!type.startsWith("image/")) return "";

    const buf = Buffer.from(await r.arrayBuffer());

    if (buf.length > 1_000_000) return "";

    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}

export default async function handler(req, res) {
  try {
    const q = req.query || {};

    const username = esc(String(q.username || "Member").slice(0, 32));
    const points = num(q.points);
    const total = num(q.total);
    const custom = num(q.custom);
    const cohost = num(q.cohost);

    const spins = [1, 2, 3, 4, 5].map(i => num(q[`spin${i}`]));

    const avatar = await avatarData(q.avatar);

    const avatarSvg = avatar
      ? `<image href="${avatar}" x="76" y="93" width="116" height="116" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>`
      : `<circle cx="134" cy="151" r="58" fill="#35102b"/>
         <text x="134" y="164" text-anchor="middle" font-family="Roboto" font-size="42" fill="#ffd8f1">${esc(username.slice(0, 1).toUpperCase())}</text>`;

    const items = [
      ["CUSTOM", custom],
      ["COHOST", cohost],
      ["SPIN 1", spins[0]],
      ["SPIN 2", spins[1]],
      ["SPIN 3", spins[2]],
      ["SPIN 4", spins[3]],
      ["SPIN 5", spins[4]]
    ];

    const itemMarkup = items.map((it, i) => {
      const x = 76 + (i % 4) * 218;
      const y = 372 + Math.floor(i / 4) * 84;

      return `
        <rect x="${x}" y="${y}" width="194" height="62"
          rx="15" fill="#160d18" stroke="#a83279" stroke-width="1.5"/>

        <text x="${x + 17}" y="${y + 25}"
          font-family="Roboto" font-size="13"
          font-weight="700" letter-spacing="1.5" fill="#e9a4d1">
          ${it[0]}
        </text>

        <text x="${x + 175}" y="${y + 42}"
          text-anchor="end" font-family="Roboto"
          font-size="25" font-weight="700" fill="#fff1fa">
          ${it[1]}
        </text>
      `;
    }).join("");

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      width="1000" height="560" viewBox="0 0 1000 560">

      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#09070d"/>
          <stop offset=".55" stop-color="#180b19"/>
          <stop offset="1" stop-color="#09070d"/>
        </linearGradient>

        <linearGradient id="pink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ff8bd5"/>
          <stop offset=".48" stop-color="#ff36ad"/>
          <stop offset="1" stop-color="#a91b78"/>
        </linearGradient>

        <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" result="b"/>
          <feMerge>
            <feMergeNode in="b"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>

        <clipPath id="avatarClip">
          <circle cx="134" cy="151" r="58"/>
        </clipPath>
      </defs>

      <rect width="1000" height="560" rx="34" fill="url(#bg)"/>

      <path d="M-40 300 C170 120 280 500 500 280 S830 100 1050 260"
        fill="none" stroke="#8e236b" stroke-opacity=".20" stroke-width="3"/>

      <path d="M-30 350 C180 170 320 540 550 320 S850 150 1040 310"
        fill="none" stroke="#ff4dbb" stroke-opacity=".13" stroke-width="2"/>

      <rect x="18" y="18" width="964" height="524" rx="27"
        fill="none" stroke="url(#pink)" stroke-width="3" filter="url(#glow)"/>

      <text x="76" y="67" font-family="Roboto"
        font-size="17" font-weight="700" letter-spacing="6" fill="#ff83d0">
        PERSONAL REWARDS
      </text>

      <text x="922" y="78" text-anchor="end"
        font-family="Roboto" font-size="40"
        font-weight="800" letter-spacing="5" fill="#fff0fa">
        BANK
      </text>

      <circle cx="134" cy="151" r="68"
        fill="none" stroke="#ff4dbb" stroke-width="4" filter="url(#glow)"/>

      ${avatarSvg}

      <text x="226" y="139" font-family="Roboto"
        font-size="34" font-weight="700" fill="#fff1fa">
        ${username}
      </text>

      <text x="226" y="174" font-family="Roboto"
        font-size="16" letter-spacing="2" fill="#d98abc">
        SAVED REWARDS &amp; POINTS
      </text>

      <rect x="226" y="194" width="250" height="2"
        rx="1" fill="#a83279"/>

      <rect x="535" y="112" width="190" height="105"
        rx="19" fill="#190e1b" stroke="#d63a9b" stroke-width="2"/>

      <text x="560" y="147" font-family="Roboto"
        font-size="14" letter-spacing="2" fill="#e9a4d1">
        POINTS
      </text>

      <text x="560" y="190" font-family="Roboto"
        font-size="37" font-weight="800" fill="#fff1fa">
        ${points}
      </text>

      <rect x="745" y="112" width="177" height="105"
        rx="19" fill="#190e1b" stroke="#d63a9b" stroke-width="2"/>

      <text x="769" y="147" font-family="Roboto"
        font-size="13" letter-spacing="1.5" fill="#e9a4d1">
        SAVED REWARDS
      </text>

      <text x="769" y="190" font-family="Roboto"
        font-size="37" font-weight="800" fill="#fff1fa">
        ${total}
      </text>

      <path d="M76 258 H922" stroke="#8f286d" stroke-width="1.5"/>

      <text x="76" y="300" font-family="Roboto"
        font-size="17" font-weight="700" letter-spacing="4" fill="#ff83d0">
        REWARD INVENTORY
      </text>

      ${itemMarkup}

      <text x="922" y="520" text-anchor="end"
        font-family="Roboto" font-size="11"
        letter-spacing="2" fill="#9e6488">
        UNI BANK • PINK EDITION
      </text>
    </svg>`;

    const png = new Resvg(svg, {
      fitTo: {
        mode: "width",
        value: 1000
      },
      font: {
        fontFiles,
        loadSystemFonts: false,
        defaultFontFamily: "Roboto",
        sansSerifFamily: "Roboto"
      }
    }).render().asPng();

    // IMAGE RESPONSE HEADERS
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Length", png.length);
    res.setHeader("Content-Disposition", "inline; filename=uni-bank.png");
    res.setHeader("X-Content-Type-Options", "nosniff");

    // Unique URLs already provide cache busting.
    res.setHeader(
      "Cache-Control",
      "public, max-age=300, s-maxage=300"
    );

    return res.status(200).send(png);

  } catch (e) {
    console.error("UNI BANK ERROR:", e);

    res.setHeader("Cache-Control", "no-store");
    return res.status(500).json({
      error: "Could not render bank card."
    });
  }
}
