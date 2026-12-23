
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

export default async function handler(req, res) {
  try {
    const q = req.query || {};

    const username = esc(String(q.username || "Member").slice(0, 32));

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

    const rawPoints = Number(q.points);
    const points = Number.isFinite(rawPoints)
      ? Math.max(0, Math.min(rawPoints, 999999))
      : 0;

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
            font-family="Roboto" font-size="30"
            font-weight="700">UNI REWARDS</text>

      <text x="500" y="180" text-anchor="middle"
            fill="#ffffff" font-family="Roboto"
            font-size="44" font-weight="700">${username}</text>

      <text x="500" y="225" text-anchor="middle"
            fill="#ff83d0" font-family="Roboto"
            font-size="20">REWARD PURCHASE CONFIRMED</text>

      <rect x="76" y="275" width="848" height="150"
            rx="22" fill="#190e1b"
            stroke="#ff36ad" stroke-width="3"/>

      <text x="500" y="330" text-anchor="middle"
            fill="#e9a4d1" font-family="Roboto"
            font-size="22">YOUR REWARD</text>

      <text x="500" y="390" text-anchor="middle"
            fill="#ffffff" font-family="Roboto"
            font-size="48" font-weight="700">${reward}</text>

      <text x="500" y="480" text-anchor="middle"
            fill="#ff83d0" font-family="Roboto"
            font-size="23">${points} POINTS SPENT</text>

      <text x="500" y="515" text-anchor="middle"
            fill="#d98abc" font-family="Roboto"
            font-size="18">EXPIRES IN 7 DAYS</text>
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

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "no-store, max-age=0");

    return res.status(200).send(png);

  } catch (error) {
    console.error("UNI REWARD ERROR:", error);

    return res.status(500).send("Reward card rendering failed");
  }
}
