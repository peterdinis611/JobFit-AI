import type { NextConfig } from "next";
import { withEve } from "eve/next";
import { staticSecurityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["unpdf", "mammoth"],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: staticSecurityHeaders(),
      },
    ];
  },
};

export default withEve(nextConfig);
