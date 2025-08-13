import axios from 'axios';
import { API_URL, API_CONFIG } from './config';

// Create an axios instance with default config
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: API_CONFIG.timeout,
  headers: API_CONFIG.headers,
});

export default apiClient;
