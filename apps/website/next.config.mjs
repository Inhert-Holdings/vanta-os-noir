/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@vanta/ui"],
  experimental: { externalDir: true }
};

export default nextConfig;
