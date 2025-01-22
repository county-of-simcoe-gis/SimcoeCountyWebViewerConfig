// jest.config.js
module.exports = {
  testEnvironment: "jest-environment-jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testPathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/node_modules/", "<rootDir>/app/__tests__/ignored/"],
  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": ["babel-jest", { presets: ["next/babel"] }],
  },
  transformIgnorePatterns: [
    "/node_modules/(?!(.*)/)", // Exclude all node_modules except ol
  ],
  moduleNameMapper: {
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
