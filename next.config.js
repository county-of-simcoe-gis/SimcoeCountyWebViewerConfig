/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  experimental: {
    forceSwcTransforms: true,
  },
  // Add transpilePackages to ensure ArcGIS modules are handled correctly
  transpilePackages: ["@arcgis/core"],
};

module.exports = nextConfig;
