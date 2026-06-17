import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isGithubPages ? "export" : undefined,
  basePath: isGithubPages ? "/vanika-apology" : undefined,
  assetPrefix: isGithubPages ? "/vanika-apology/" : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
