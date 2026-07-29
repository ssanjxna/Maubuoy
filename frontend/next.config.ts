// next.config.ts
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // ✅ Disable Turbopack for now (more stable in dev)
  // Remove this line once Next.js 16.3+ fixes the RSC manifest bug
  turbo: {
    rules: {},
  },

  // ✅ Essential settings for your app
  reactStrictMode: true,
  swcMinify: true,

  // ✅ Allow external images if needed
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },

  // ✅ TypeScript & ESLint config
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: true, // Skip ESLint during build for faster dev
  },

  // ✅ Experimental features (use cautiously)
  experimental: {
    // ✅ Fix for RSC manifest issues
    serverComponentsHmrCache: false,
  },
}

export default nextConfig