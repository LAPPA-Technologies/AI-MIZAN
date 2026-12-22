/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true
  },
  // Official PDFs shown to reviewers in /admin/extraction (copied there by
  // scripts/laws/import-draft.ts) must ship with the route that serves them.
  outputFileTracingIncludes: {
    "/api/admin/extraction/pdf/[sourceId]": ["./data/sources/**/*.pdf"],
    // Fonts and logo drawn into shared result pictures.
    "/api/share-card/[slug]": ["./lib/og/**/*"]
  },
  experimental: {
    // Seconds a visited page is kept in the browser, so going back to it is instant.
    staleTimes: { dynamic: 60, static: 300 },
    serverActions: {
      bodySizeLimit: "2mb"
    }
  },
  async redirects() {
    return [
      { source: "/simulators", destination: "/simulateurs", permanent: false },
      { source: "/simulators/:path*", destination: "/simulateurs/:path*", permanent: false },
      // data/courts.ts holds placeholder phone numbers and addresses: hidden until checked.
      { source: "/services/courts/:path*", destination: "/services#courts", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload"
          },
          {
            key: "Permissions-Policy",
            // Voice search is kept for the phone app; switch to microphone=(self) if it
            // returns to the website, together with the privacy page's voice section.
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()"
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data: https://fonts.gstatic.com",
              "connect-src 'self' https://api.deepseek.com https://fonts.googleapis.com https://fonts.gstatic.com",
              "frame-ancestors 'none'"
            ].join("; ")
          }
        ]
      },
      {
        // The review tool shows official PDFs in a frame on the same site.
        // Later rules override earlier ones for the same header key.
        source: "/api/admin/extraction/pdf/:id",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'self'" }
        ]
      }
    ];
  }
};

export default nextConfig;
