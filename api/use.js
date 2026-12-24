
import { Resvg } from "@resvg/resvg-js";

const esc = (v = "") =>
  String(v).replace(/[&<>"']/g, c => ({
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
    if (!url || !/^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\//i.test(url)) return "";

    const r = await fetch(url, {
      signal: AbortSignal.timeout(4500)
    });

    if (!r.ok) return "";

    const type = r.headers.get("content-type") || "image/png";
    if (!type.startsWith("image/")) return "";

    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 2_000_000) return "";

    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}

export default async function handler(req, res) {
  try {
    const q = req.query || {};

    const username = esc(String(q.username || "Member").slice(0, 32));
    const rewardKey = String(q.reward || "custom").toLowerCase();

    const rewards = {
      custom: ["CUSTOM", 20],
      cohost: ["COHOST", 20],
      spin1: ["SPIN 1", 5],
      spin2: ["SPIN 2", 10],
      spin3: ["SPIN 3", 15],
      spin4: ["SPIN 4", 20],
      spin5: ["SPIN 5", 25]
    };

    const reward = rewards[rewardKey] || ["REWARD", 0];
    const rewardName = reward[0];
    const points = num(q.points) || reward[1];

    const timestamp = num(q.usedAt) || Math.floor(Date.now() / 1000);
    const usedDate = new Date(timestamp * 1000).toLocaleDateString(
      "en-US",
      { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }
    );

    const avatar = await avatarData(q.avatar);

    const avatarSvg = avatar
      ? `<image href="${avatar}" x="86" y="164" width="150" height="150" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>`
      : `<circle cx="161" cy="239" r="75" fill="#35102b"/><text x="161" y="257" text-anchor="middle" font-family="Arial" font-size="52" fill="#ffd8f1">${esc(username.slice(0, 1).toUpperCase())}</text>`;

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
          <circle cx="161" cy="239" r="75"/>
        </clipPath>
      </defs>

      <rect width="1000" height="560" rx="34" fill="url(#bg)"/>

      <path d="M-40 300 C170 120 280 500 500 280 S830 100 1050 260"
        fill="none" stroke="#8e236b" stroke-opacity=".20" stroke-width="3"/>

      <path d="M-30 350 C180 170 320 540 550 320 S850 150 1040 310"
        fill="none" stroke="#ff4dbb" stroke-opacity=".13" stroke-width="2"/>

      <rect x="18" y="18" width="964" height="524" rx="27"
        fill="none" stroke="url(#pink)" stroke-width="3" filter="url(#glow)"/>

      <text x="76" y="75" font-family="Arial,sans-serif"
        font-size="17" font-weight="700" letter-spacing="6"
        fill="#ff83d0">UNI REWARDS</text>

      <text x="922" y="82" text-anchor="end"
        font-family="Arial,sans-serif" font-size="39"
        font-weight="800" letter-spacing="3" fill="#fff0fa">USED</text>

      <text x="76" y="133" font-family="Arial,sans-serif"
        font-size="25" font-weight="800" letter-spacing="3"
        fill="#fff1fa">REWARD USED</text>

      <circle cx="161" cy="239" r="88"
        fill="none" stroke="#ff4dbb" stroke-width="4" filter="url(#glow)"/>

      ${avatarSvg}

      <text x="290" y="190" font-family="Arial,sans-serif"
        font-size="15" font-weight="700" letter-spacing="3"
        fill="#e9a4d1">MEMBER</text>

      <text x="290" y="235" font-family="Arial,sans-serif"
        font-size="34" font-weight="700" fill="#fff1fa">${username}</text>

      <rect x="290" y="258" width="590" height="2"
        rx="1" fill="#a83279"/>

      <text x="290" y="306" font-family="Arial,sans-serif"
        font-size="15" font-weight="700" letter-spacing="3"
        fill="#e9a4d1">REWARD USED</text>

      <text x="290" y="354" font-family="Arial,sans-serif"
        font-size="40" font-weight="800" fill="#ff83d0">${rewardName}</text>

      <rect x="76" y="390" width="270" height="75" rx="16"
        fill="#190e1b" stroke="#d63a9b" stroke-width="2"/>

      <text x="98" y="420" font-family="Arial,sans-serif"
        font-size="13" letter-spacing="2" fill="#e9a4d1">POINTS VALUE</text>

      <text x="98" y="451" font-family="Arial,sans-serif"
        font-size="27" font-weight="800" fill="#fff1fa">${points} POINTS</text>

      <rect x="365" y="390" width="250" height="75" rx="16"
        fill="#190e1b" stroke="#d63a9b" stroke-width="2"/>

      <text x="387" y="420" font-family="Arial,sans-serif"
        font-size="13" letter-spacing="2" fill="#e9a4d1">DATE USED</text>

      <text x="387" y="451" font-family="Arial,sans-serif"
        font-size="22" font-weight="800" fill="#fff1fa">${usedDate}</text>

      <rect x="634" y="390" width="290" height="75" rx="16"
        fill="#190e1b" stroke="#d63a9b" stroke-width="2"/>

      <text x="656" y="420" font-family="Arial,sans-serif"
        font-size="13" letter-spacing="2" fill="#e9a4d1">STATUS</text>

      <text x="656" y="451" font-family="Arial,sans-serif"
        font-size="22" font-weight="800" fill="#ff83d0">SUCCESSFUL</text>

      <text x="922" y="515" text-anchor="end"
        font-family="Arial,sans-serif" font-size="11"
        letter-spacing="2" fill="#9e6488">UNI REWARDS • PINK EDITION</text>
    </svg>`;

    const png = new Resvg(svg, {
      fitTo: { mode: "width", value: 1000 }
    }).render().asPng();

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "no-store, max-age=0");
    res.status(200).send(png);

  } catch (e) {
    res.status(500).json({
      error: "Could not render used reward card."
    });
  }
}
