// Renders the vector artwork (assets/nft42.svg) into a 1000x1000 PNG
// (assets/nft42.png). PNG is displayed by every wallet and marketplace.
//
// Usage: npm run render
const fs = require("fs");
const path = require("path");
const { Resvg } = require("@resvg/resvg-js");

const SVG_PATH = path.join(__dirname, "..", "assets", "nft42.svg");
const PNG_PATH = path.join(__dirname, "..", "assets", "nft42.png");

const svgSource = fs.readFileSync(SVG_PATH, "utf8");
const renderer = new Resvg(svgSource, {
  fitTo: { mode: "width", value: 1000 },
  font: { loadSystemFonts: true },
});
fs.writeFileSync(PNG_PATH, renderer.render().asPng());
console.log(`Rendered ${path.relative(process.cwd(), PNG_PATH)}`);
