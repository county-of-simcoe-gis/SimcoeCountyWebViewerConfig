/** @type {import('next').NextConfig} */
const packageJson = require("./package.json");

const nextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
  },
  output: "standalone",
  experimental: {
    forceSwcTransforms: true,
  },
  // Add transpilePackages to ensure ArcGIS modules are handled correctly
  transpilePackages: ["@arcgis/core"],
  // Configure the base path for the application
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "/",
  // Rewrites are likely not needed if NEXTAUTH_URL is set correctly
};

module.exports = nextConfig;
