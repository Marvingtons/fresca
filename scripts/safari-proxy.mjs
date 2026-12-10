// Local testing in Safari only (docs/DEPLOY.md, section 12).
//
//   node scripts/safari-proxy.mjs                 http://localhost:3002 -> http://localhost:3001
//   node scripts/safari-proxy.mjs 3002 8787       or in front of the OpenNext preview
//
// The site's Content-Security-Policy (next.config.mjs) ends with
// upgrade-insecure-requests. Safari applies it to http://localhost, so it asks
// for the CSS and JavaScript over https://localhost, which fails, and the page
// loads unstyled. Chrome exempts localhost. This proxy forwards every request
// to the local server and drops that one directive from the response header.
// The site's policy is unchanged; never use this in front of production.
import http from "node:http";

const [port = 3002, target = 3001] = process.argv.slice(2).map(Number);

http
  .createServer((req, res) => {
    const upstream = http.request({ host: "localhost", port: target, path: req.url, method: req.method, headers: req.headers }, (r) => {
      const headers = { ...r.headers };
      const csp = headers["content-security-policy"];
      if (csp) headers["content-security-policy"] = csp.replace(/;?\s*upgrade-insecure-requests/, "");
      res.writeHead(r.statusCode ?? 502, headers);
      r.pipe(res);
    });
    upstream.on("error", () => {
      res.writeHead(502, { "content-type": "text/plain" });
      res.end(`Nothing on http://localhost:${target}. Start the site first (npx next start -p ${target}).`);
    });
    req.pipe(upstream);
  })
  .listen(port, () => console.log(`Safari test proxy: http://localhost:${port} -> http://localhost:${target}`));
