import type { NextConfig } from "next";

/**
 * Security response headers. The audit found none of these set.
 *
 * There is deliberately no Content-Security-Policy here: the app inlines
 * styles through Tailwind and framer-motion and embeds a Google Maps iframe,
 * so a CSP has to be authored and tested against a real deployment rather
 * than guessed at. Shipping a broken one would take the map and the contact
 * flow down with it. The headers below are the ones that are safe to set
 * blind, and they cover clickjacking, MIME sniffing, referrer leakage and
 * unrequested device access.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Belt and braces with frame-ancestors for browsers that predate CSP3.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Permissions-Policy",
    // Nothing on the site asks for any of these.
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=()",
  },
];

/**
 * Free audit reports come through /audit/... from the audit service (see
 * rewrites below) and carry text read from other people's websites and typed
 * into a public form. The service escapes it and sends this same policy for a
 * report page; it is set here too, so whichever header wins on the way
 * through, nothing on a report can post a form or load anything from
 * elsewhere on this site's origin, and the only script that can run is the
 * report's view beacon, allowed by its SHA-256 hash. The beacon posts to
 * /audit/report/<slug>/seen once the reader scrolls or taps, so the team sees
 * real views. The hash must match the audit service's VIEW_SCRIPT_HASH
 * (lead-system audit/src/core/app/views.ts).
 */
const auditHeaders = [
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; font-src 'self'; script-src 'sha256-zVqxBGubrvHkH66203Wx7RB2V+slz1fMJ/sgnkq50XI='; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "X-Content-Type-Options", value: "nosniff" },
];

const nextConfig: NextConfig = {
  // One canonical shape per URL: no trailing slash, so /services and
  // /services/ cannot both be indexed.
  trailingSlash: false,
  poweredByHeader: false,

  // Loaded with Node's own require at runtime rather than bundled: nodemailer
  // reaches for Node built-ins (net, tls, dns) the bundler gains nothing from
  // rewriting. Used by the enquiry email in src/lib/notify.
  serverExternalPackages: ["nodemailer"],

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // After the site-wide rule, so its stricter policy wins under /audit/.
      { source: "/audit/:path*", headers: auditHeaders },
    ];
  },

  /*
   * Free audit reports live on the audit service, a Cloudflare Worker, which
   * serves each one under /audit/report/<slug> with its pictures, PDF and
   * files under /audit/ too. Passing /audit/... straight through keeps the
   * links in the report emails on imsuyaglobal.com. The Worker sends its own
   * noindex and Content-Security-Policy headers with them.
   */
  async rewrites() {
    return [{ source: "/audit/:path*", destination: "https://imsuya-audit.imsuyaglobal.workers.dev/audit/:path*" }];
  },

  async redirects() {
    return [
      // The light-ground Victoriashire concept was withdrawn. Send its URL to
      // the surviving case study rather than leaving a 404 behind.
      {
        source: "/portfolio/victoriashire-one",
        destination: "/portfolio",
        permanent: true,
      },
      // Off the portfolio in Part 5 (17 Dec 2026).
      ...["mojo-momo-crav", "victoriashire-three", "wrap-district", "my-french-factory-b"].map((slug) => ({
        source: `/portfolio/${slug}`,
        destination: "/portfolio",
        permanent: true,
      })),
      // The CTO's portrait moved to a new file when the real photograph
      // replaced the stock placeholder; anything that cached the old URL
      // (search results, shared structured data) follows it.
      {
        source: "/team/developer.png",
        destination: "/team/rishikesh.jpg",
        permanent: true,
      },
      // Summer Academy is off the portfolio: both of its routes were
      // withdrawn, one in part 4 and the other in the September review.
      {
        source: "/portfolio/summer-academy-nova",
        destination: "/portfolio",
        permanent: true,
      },
      {
        source: "/portfolio/summer-academy-sunshine",
        destination: "/portfolio",
        permanent: true,
      },
      /*
       * Nine service pages became four. Each retired URL goes to the page that
       * now covers its subject, and the three disciplines the studio no longer
       * sells go to the services index rather than to an unrelated page.
       */
      {
        source: "/services/ai-automation",
        destination: "/services/ai-products",
        permanent: true,
      },
      {
        source: "/services/merchandise-design",
        destination: "/services/custom-digital-design",
        permanent: true,
      },
      { source: "/services/digital-marketing", destination: "/services", permanent: true },
      { source: "/services/social-media-management", destination: "/services", permanent: true },
      { source: "/services/corporate-gifts", destination: "/services", permanent: true },
    ];
  },
};

export default nextConfig;
