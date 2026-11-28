/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  // Apple fetches this exact path for Universal Links (no file extension)
  async rewrites() {
    return [{ source: "/.well-known/apple-app-site-association", destination: "/aasa" }]
  },
}
module.exports = nextConfig
