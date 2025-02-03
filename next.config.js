// const isDev = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // basePath: !isDev && process.env.BASE_PATH ? process.env.BASE_PATH : "",
  output: "standalone",
  experimental: {
    forceSwcTransforms: true,
  },
};

module.exports = nextConfig;
