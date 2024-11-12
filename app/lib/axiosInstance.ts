// lib/axiosInstance.ts

import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: '/api', // This baseURL will prepend /api to all requests made using this instance
});

export default axiosInstance;

