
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

const num = v => {
  const n = Number.parseInt(String(v ?? "0"), 10);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

async function getAvatar(url) {
  try {
    if (
      !url ||
      !/^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\//i.test(url)
    ) return "";

    const r = await fetch(url, {
      signal: AbortSignal.timeout(1200)
    });

    if (!r.ok) return "";

    const type = r.headers.get("content-type") || "";
    if (!type.startsWith("image/")) return "";

    const b = Buffer.from(await r.arrayBuffer());

    if (b.length > 500000) return "";

    return `data:${type};base64,${b.toString("base64")}`;
  } catch {
    return "";
  }
}

export default async function handler(req, res) {
  try {
    const q = req.query || {};

    let members = [];

    try {
      members = JSON.parse(q.data || "[]");
    } catch {
      members = [];
    }

    members = members.slice(0, 10);

    // Download all avatars simultaneously.
    const rows = await Promise.all(
      members.map(async m => ({
        name: String(m.name || "Member").slice(0, 22),
        points: num(m.points),
        avatar: await getAvatar(m.avatar)
      }))
    );

    const rowMarkup = rows.map((m, i) => {
      const y = 200 + i * 63;
      const medal = ["🥇", "🥈", "🥉"][i] || `#${i + 1}`;

      const avatar = m.avatar
        ? `<image href="${m.avatar}" x="128" y="${y - 20}" width="42" height="42" clip-path="url(#av${i})"/>`
        : `<circle cx="149" cy="${y + 1}" r="21" fill="#35102b"/>`;

      return `
        <defs>
          <clipPath id="av${i}">
            <circle cx="149" cy="${y + 1}" r="21"/>
          </clipPath>
        </defs>

        <rect x="76" y="${y - 25}" width="848" height="54"
          rx="14" fill="${i < 3 ? "#291329" : "#160d18"}"
          stroke="${i === 0 ? "#ff8bd5" : "#a83279"}"
          stroke-width="${i < 3 ? 2 : 1.3}"/>

        <text x="96" y="${y + 7}" font-family="Roboto"
          font-size="19" font-weight="700" fill="#ff83d0">
          ${medal}
        </text>

        ${avatar}

        <text x="192" y="${y + 7}" font-family="Roboto"
          font-size="20" font-weight="700" fill="#fff1fa">
          ${esc(m.name)}
        </text>

        <text x="895" y="${y + 7}" text-anchor="end"
          font-family="Roboto" font-size="21"
          font-weight="700" fill="#ff8bd5">
          ${m.points.toLocaleString("en-US")} points
        </text>
      `;
    }).join("");

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
      width="1000" height="900" viewBox="0 0 1000 900">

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
      </defs>

      <rect width="1000" height="900" rx="34" fill="url(#bg)"/>

      <rect x="18" y="18" width="964" height="864"
        rx="27" fill="none" stroke="url(#pink)" stroke-width="3"/>

      <text x="76" y="70" font-family="Roboto"
        font-size="17" font-weight="700"
        letter-spacing="6" fill="#ff83d0">
        PERSONAL RANKINGS
      </text>

      <text x="500" y="130" text-anchor="middle"
        font-family="Roboto" font-size="43"
        font-weight="700" letter-spacing="4" fill="#fff0fa">
        POINTS LEADERBOARD
      </text>

      <text x="500" y="163" text-anchor="middle"
        font-family="Roboto" font-size="15"
        letter-spacing="3" fill="#d98abc">
        TOP 10 MEMBERS
      </text>

      <path d="M76 180 H924" stroke="#a83279" stroke-width="2"/>

      ${rowMarkup || `
        <text x="500" y="450" text-anchor="middle"
          font-family="Roboto" font-size="25" fill="#ff83d0">
          No leaderboard data found.
        </text>
      `}

      <text x="922" y="855" text-anchor="end"
        font-family="Roboto" font-size="11"
        letter-spacing="2" fill="#9e6488">
        UNI • PINK EDITION
      </text>
    </svg>`;

    const png = new Resvg(svg, {
      fitTo: { mode: "width", value: 1000 },
      font: {
        fontFiles,
        loadSystemFonts: false,
        defaultFontFamily: "Roboto",
        sansSerifFamily: "Roboto"
      }
    }).render().asPng();

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    return res.status(200).send(png);

  } catch (e) {
    console.error("LEADERBOARD ERROR:", e);
    return res.status(500).json({
      error: "Could not render leaderboard."
    });
  }
}
