import axios from 'axios';

const reservasApi = axios.create({
  baseURL: import.meta.env.VITE_RESERVAS_API_URL || 'http://localhost:8000/api'
});

reservasApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default reservasApi;