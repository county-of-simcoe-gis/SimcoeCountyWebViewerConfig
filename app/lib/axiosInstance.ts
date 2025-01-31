// lib/axiosInstance.ts

import axios from "axios";
let basePath = "/api";
if (process.env.NODE_ENV !== "development" && !process.env.BASE_PATH) basePath = `${process.env.BASE_PATH}${basePath}`;
const axiosInstance = axios.create({
  baseURL: basePath, // This baseURL will prepend /api to all requests made using this instance
});

export default axiosInstance;
