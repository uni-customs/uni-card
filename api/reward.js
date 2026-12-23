
export default async function handler(req, res) {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="560">
    <rect width="1000" height="560" fill="#160b19"/>
    <rect x="15" y="15" width="970" height="530"
      rx="30" fill="none" stroke="#ff36ad" stroke-width="5"/>
    <text x="500" y="150" text-anchor="middle"
      fill="#ff83d0" font-size="60" font-family="Arial">
      UNI REWARDS TEST
    </text>
    <text x="500" y="300" text-anchor="middle"
      fill="white" font-size="50" font-family="Arial">
      TEXT IS WORKING
    </text>
    <text x="500" y="420" text-anchor="middle"
      fill="#ff83d0" font-size="35" font-family="Arial">
      CUSTOM REWARD
    </text>
  </svg>`;

  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(svg);
}
