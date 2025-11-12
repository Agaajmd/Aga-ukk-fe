/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Enable Turbopack (Next.js 16) and avoid eval-based source maps with devtools option
  turbopack: {},
  devIndicators: {
    devtools: { 
      // Prefer source-map to avoid 'unsafe-eval' with strict CSP in dev
      sourceMap: true
    }
  }
}

export default nextConfig
