import axios from 'axios';

// CONFIGURACIÓN CENTRALIZADA
const api = axios.create({
   baseURL: 'https://eventia-backend-9khs.onrender.com/api', 
});

// Antes de salir, cada petición revisa si tienes un token y se lo pega.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;