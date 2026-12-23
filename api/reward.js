
import { Resvg } from "@resvg/resvg-js";

export default async function handler(req, res) {
  try {
    const q = req.query || {};

    const username = String(q.username || "Member").slice(0, 32);
    const rewardNames = {
      custom: "CUSTOM",
      cohost: "COHOST",
      spin1: "SPIN 1",
      spin2: "SPIN 2",
      spin3: "SPIN 3",
      spin4: "SPIN 4",
      spin5: "SPIN 5"
    };

    const reward = rewardNames[String(q.reward || "").toLowerCase()];

    if (!reward) {
      return res.status(400).send("Invalid reward");
    }

    const points = Math.max(0, Number(q.points) || 0);

    const safe = (v) =>
      String(v).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;"
      }[c]));

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="1000" height="560" viewBox="0 0 1000 560">

      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#09070d"/>
          <stop offset="1" stop-color="#250b20"/>
        </linearGradient>
        <linearGradient id="pink">
          <stop offset="0" stop-color="#ff8bd5"/>
          <stop offset="1" stop-color="#a91b78"/>
        </linearGradient>
      </defs>

      <rect width="1000" height="560" rx="34" fill="url(#bg)"/>
      <rect x="18" y="18" width="964" height="524"
            rx="27" fill="none" stroke="url(#pink)" stroke-width="4"/>

      <text x="76" y="85" fill="#ff83d0"
            font-family="sans-serif" font-size="30"
            font-weight="bold">UNI REWARDS</text>

      <text x="500" y="180" text-anchor="middle"
            fill="#ffffff" font-family="sans-serif"
            font-size="44" font-weight="bold">${safe(username)}</text>

      <text x="500" y="225" text-anchor="middle"
            fill="#ff83d0" font-family="sans-serif"
            font-size="20">REWARD PURCHASE CONFIRMED</text>

      <rect x="76" y="275" width="848" height="150"
            rx="22" fill="#190e1b"
            stroke="#ff36ad" stroke-width="3"/>

      <text x="500" y="330" text-anchor="middle"
            fill="#e9a4d1" font-family="sans-serif"
            font-size="22">YOUR REWARD</text>

      <text x="500" y="390" text-anchor="middle"
            fill="#ffffff" font-family="sans-serif"
            font-size="48" font-weight="bold">${reward}</text>

      <text x="500" y="480" text-anchor="middle"
            fill="#ff83d0" font-family="sans-serif"
            font-size="23">${points} POINTS SPENT</text>

      <text x="500" y="515" text-anchor="middle"
            fill="#d98abc" font-family="sans-serif"
            font-size="18">EXPIRES IN 7 DAYS</text>
    </svg>`;

    const png = new Resvg(svg, {
      fitTo: { mode: "width", value: 1000 },
      font: { loadSystemFonts: false }
    }).render().asPng();

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(png);

  } catch (error) {
    console.error(error);
    return res.status(500).send("Reward card rendering failed");
  }
}
