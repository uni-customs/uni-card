
import { Resvg } from "@resvg/resvg-js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const fontFiles = [
  path.join(__dirname, "../fonts/Roboto-Regular.ttf"),
  path.join(__dirname, "../fonts/Roboto-Bold.ttf")
];

const rewards = [
  ["CHOOSE SONG", 5],
  ["1 SPIN", 3],
  ["2 SPINS", 5],
  ["3 SPINS", 7],
  ["4 SPINS", 9],
  ["5 SPINS", 11],
  ["CUSTOM", 15],
  ["CO-HOST", 20],
  ["1,200 V-BUCKS", 70],
  ["$15 GIFT CARD", 110],
  ["$50 GIFT CARD", 250]
];

export default async function handler(req, res) {
  try {
    const cards = rewards.map((item, i) => {
      const x = 76 + (i % 3) * 286;
      const y = 190 + Math.floor(i / 3) * 112;

      return `
        <rect x="${x}" y="${y}" width="260" height="88"
          rx="17" fill="#160d18"
          stroke="#a83279" stroke-width="1.8"/>

        <text x="${x + 20}" y="${y + 35}"
          font-family="Roboto" font-size="16"
          font-weight="700" letter-spacing="1"
          fill="#ffe8f7">
          ${item[0]}
        </text>

        <text x="${x + 20}" y="${y + 65}"
          font-family="Roboto" font-size="13"
          fill="#d98abc">
          REDEEMABLE REWARD
        </text>

        <rect x="${x + 166}" y="${y + 49}"
          width="78" height="27" rx="9"
          fill="#a91b78"/>

        <text x="${x + 205}" y="${y + 68}"
          text-anchor="middle"
          font-family="Roboto" font-size="14"
          font-weight="700" fill="#ffffff">
          ${item[1]} PTS
        </text>
      `;
    }).join("");

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
      width="1000" height="760" viewBox="0 0 1000 760">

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
      </defs>

      <rect width="1000" height="760" rx="34" fill="url(#bg)"/>

      <path d="M-40 300 C170 120 280 500 500 280 S830 100 1050 260"
        fill="none" stroke="#8e236b"
        stroke-opacity=".20" stroke-width="3"/>

      <rect x="18" y="18" width="964" height="724"
        rx="27" fill="none"
        stroke="url(#pink)" stroke-width="3"
        filter="url(#glow)"/>

      <text x="76" y="75"
        font-family="Roboto" font-size="17"
        font-weight="700" letter-spacing="6"
        fill="#ff83d0">
        UNI REWARDS
      </text>

      <text x="500" y="139"
        text-anchor="middle"
        font-family="Roboto" font-size="54"
        font-weight="700" letter-spacing="9"
        fill="#fff0fa">
        SHOP
      </text>

      <text x="500" y="169"
        text-anchor="middle"
        font-family="Roboto" font-size="14"
        letter-spacing="3" fill="#d98abc">
        CHOOSE YOUR REWARD • SPEND YOUR POINTS
      </text>

      <path d="M76 178 H924"
        stroke="#8f286d" stroke-width="1.5"/>

      ${cards}

      <text x="500" y="700"
        text-anchor="middle"
        font-family="Roboto" font-size="13"
        letter-spacing="3" fill="#ff83d0">
        PURCHASE REWARDS WITH YOUR BANK POINTS
      </text>

      <text x="922" y="727"
        text-anchor="end"
        font-family="Roboto" font-size="10"
        letter-spacing="2" fill="#9e6488">
        UNI SHOP • PINK EDITION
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

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Length", png.length);
    res.setHeader("Content-Disposition", "inline; filename=uni-shop.png");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");

    return res.status(200).send(png);

  } catch (e) {
    console.error("UNI SHOP ERROR:", e);

    res.setHeader("Cache-Control", "no-store");

    return res.status(500).json({
      error: "Could not render shop image."
    });
  }
}
