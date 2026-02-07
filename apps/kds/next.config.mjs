/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@vanta/ui", "@vanta/shared"],
  experimental: {
    externalDir: true
  }
};

export default nextConfig;
