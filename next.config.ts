import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't advertise the framework in an X-Powered-By response header.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Stop browsers MIME-sniffing responses into a different type.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Send only the origin as referrer to other sites, so shared
          // report URLs (which encode the workload) don't leak via Referer.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
