// Custom server entry point for hosts that run Node apps through Phusion
// Passenger (e.g. SiteGround's Site Tools -> Node.js). Passenger sets the PORT
// environment variable and expects the app to listen on it.
//
// Set this file as the "Application startup file" in SiteGround's Node.js setup.
// Requires a production build first: `npm run build`.

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const port = process.env.PORT || 3000;
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    handle(req, res, parse(req.url, true));
  }).listen(port, () => {
    console.log(`> Junjulaa ready on port ${port}`);
  });
});
