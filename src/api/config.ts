// API configuration for different environments

// Development URL (local)
const DEV_API_URL = 'http://localhost:5000/api';

// Production URL (Render deployment)
const PROD_API_URL = 'https://ironapp.onrender.com/api';

// Set this to true to use production API, false to use development API
const USE_PRODUCTION_API = true;

// Export the API URL based on environment setting
export const API_URL = USE_PRODUCTION_API ? PROD_API_URL : DEV_API_URL;

// Export other API configuration settings if needed
export const API_CONFIG = {
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
};
