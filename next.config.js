const isDev = process.env.NODE_ENV === "development";

module.exports = {
  basePath: !isDev && process.env.BASE_PATH ? process.env.BASE_PATH : "",
  output: "standalone",
  // experimental: {
  //   forceSwcTransforms: true,
  // },
};
