/** @type {import('next').NextConfig} */
// NEXT_OUTPUT=export builds plain static files (used by the desktop sandbox); the default
// build is the normal server build.
const exportStatic = process.env.NEXT_OUTPUT === "export";
const nextConfig = {
  reactStrictMode: true,
  images: exportStatic ? { unoptimized: true } : { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  ...(exportStatic ? { output: "export", trailingSlash: true } : {}),
};

export default nextConfig;
