/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/xiaomi-14t',
  assetPrefix: '/xiaomi-14t',
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
