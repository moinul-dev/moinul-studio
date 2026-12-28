/* Moinul Studio portfolio — Cloudflare Pages advanced-mode worker.
   Static site only; this adds security headers on every response.
   No secrets, no API. Inline script/style exist on the page, so CSP
   keeps 'unsafe-inline' for them while locking everything else down. */

const SECURITY_HEADERS = {
  "content-security-policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; " +
    "connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; " +
    "frame-ancestors 'none'; upgrade-insecure-requests",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "cross-origin-opener-policy": "same-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/favicon.ico") {
      return Response.redirect(new URL("/og-image.png", url).toString(), 302);
    }
    if (!env.ASSETS) return new Response("Static assets are not bound.", { status: 404 });
    let res = await env.ASSETS.fetch(request);
    if (res.status === 404 && request.method === "GET" && !/\.[a-z0-9]+$/i.test(url.pathname)) {
      res = await env.ASSETS.fetch(new Request(new URL("/index.html", url), request));
    }
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
    if (url.pathname === "/" || url.pathname.endsWith(".html")) {
      headers.set("cache-control", "no-cache");
    }
    return new Response(res.body, { status: res.status, headers });
  },
};
