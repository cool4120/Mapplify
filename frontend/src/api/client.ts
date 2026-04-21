import axios from 'axios';

// The base URL can later be configured via Vite environment variables (.env)
// e.g., import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetcher = (url: string) => apiClient.get(url).then(res => res.data);
