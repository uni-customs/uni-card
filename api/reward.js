
import { Resvg } from "@resvg/resvg-js";

const esc = (v = "") =>
  String(v).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&apos;"
  }[c]));

const rewards = {
  custom: "CUSTOM",
  cohost: "COHOST",
  spin1: "SPIN 1",
  spin2: "SPIN 2",
  spin3: "SPIN 3",
  spin4: "SPIN 4",
  spin5: "SPIN 5"
};

async function getAvatar(url) {
  try {
    if (!/^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\//i.test(url || "")) return "";
    const response = await fetch(url, {
      signal: AbortSignal.timeout(4500)
    });
    if (!response.ok) return "";
    const type = response.headers.get("content-type") || "";
    if (!type.startsWith("image/")) return "";
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length > 2000000) return "";
    return `data:${type};base64,${data.toString("base64")}`;
  } catch {
    return "";
  }
}

export default async function handler(req, res) {
  try {
    const q = req.query || {};

    const username = esc(String(q.username || "Member").slice(0, 32));
    const reward = rewards[String(q.reward || "").toLowerCase()];

    if (!reward) {
      return res.status(400).json({ error: "Invalid reward" });
    }

    const points = Math.max(0, Math.min(999999, Number(q.points) || 0));
    const avatar = await getAvatar(q.avatar);

    const avatarSvg = avatar
      ? `<image href="${avatar}" x="82" y="104" width="140" height="140" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>`
      : `<circle cx="152" cy="174" r="70" fill="#35102b"/>
         <text x="152" y="190" text-anchor="middle" font-size="48" fill="#ffd8f1">${esc(username.charAt(0).toUpperCase())}</text>`;

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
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
          <circle cx="152" cy="174" r="70"/>
        </clipPath>
      </defs>

      <rect width="1000" height="560" rx="34" fill="url(#bg)"/>

      <path d="M-40 300 C170 120 280 500 500 280 S830 100 1050 260"
            fill="none" stroke="#8e236b" stroke-opacity=".20" stroke-width="3"/>

      <path d="M-30 350 C180 170 320 540 550 320 S850 150 1040 310"
            fill="none" stroke="#ff4dbb" stroke-opacity=".13" stroke-width="2"/>

      <rect x="18" y="18" width="964" height="524" rx="27"
            fill="none" stroke="url(#pink)" stroke-width="3" filter="url(#glow)"/>

      <text x="76" y="75" font-family="Arial" font-size="18"
            font-weight="700" letter-spacing="6" fill="#ff83d0">
        UNI REWARDS
      </text>

      <text x="922" y="78" text-anchor="end"
            font-family="Arial" font-size="35" font-weight="800"
            letter-spacing="4" fill="#fff0fa">
        REDEEMED
      </text>

      <circle cx="152" cy="174" r="80" fill="none"
              stroke="#ff4dbb" stroke-width="4" filter="url(#glow)"/>

      ${avatarSvg}

      <text x="265" y="157" font-family="Arial" font-size="34"
            font-weight="700" fill="#fff1fa">${username}</text>

      <text x="265" y="194" font-family="Arial" font-size="16"
            letter-spacing="3" fill="#d98abc">
        REWARD PURCHASE CONFIRMED
      </text>

      <path d="M76 285 H922" stroke="#8f286d" stroke-width="1.5"/>

      <rect x="76" y="320" width="848" height="130" rx="22"
            fill="#190e1b" stroke="url(#pink)" stroke-width="2"/>

      <text x="500" y="365" text-anchor="middle"
            font-family="Arial" font-size="16" font-weight="700"
            letter-spacing="5" fill="#e9a4d1">
        YOUR REWARD
      </text>

      <text x="500" y="418" text-anchor="middle"
            font-family="Arial" font-size="42" font-weight="800"
            letter-spacing="3" fill="#fff1fa">
        ${reward}
      </text>

      <text x="500" y="487" text-anchor="middle"
            font-family="Arial" font-size="17" fill="#ff83d0">
        ${points} POINTS SPENT • EXPIRES IN 7 DAYS
      </text>

      <text x="922" y="520" text-anchor="end"
            font-family="Arial" font-size="11" letter-spacing="2"
            fill="#9e6488">
        UNI BANK • PINK EDITION
      </text>

    </svg>`;

  const png = new Resvg(svg, {
  fitTo: { mode: "width", value: 1000 },
  font: {
    loadSystemFonts: true
  }
}).render().asPng();

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).send(png);

  } catch (error) {
    return res.status(500).json({
      error: "Could not render reward card."
    });
  }
}
