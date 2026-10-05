// jest.config.js
module.exports = {
  testEnvironment: "jest-environment-jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testPathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/node_modules/", "<rootDir>/app/__tests__/ignored/"],
  modulePathIgnorePatterns: ["<rootDir>/.next/"],
  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": [
      "babel-jest",
      {
        presets: ["next/babel"],
        plugins: ["@babel/plugin-transform-private-methods"],
      },
    ],
  },
  transformIgnorePatterns: [
    "/node_modules/(?!(.*)/)", // Exclude all node_modules except ol
  ],
  moduleNameMapper: {
    // Map the `@/../config/...` escape hatch (used by components importing repo-root config)
    // to the real location so it can be mocked consistently in tests.
    "^@/\\.\\./config/(.*)$": "<rootDir>/config/$1",
    "^@/(.*)$": "<rootDir>/app/$1",
  },
  reporters: [
    "default",
    // [
    //   "jest-junit",
    //   {
    //     outputDirectory: "test-results",
    //     outputName: "test-results.xml",
    //   },
    // ],
  ],
};
