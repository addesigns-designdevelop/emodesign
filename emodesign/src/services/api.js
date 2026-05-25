import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
});

// Request interceptor: attach access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only retry if:
    // - status is 401 (unauthorized)
    // - request hasn't been retried yet
    // - we have a refresh token
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      localStorage.getItem('refresh_token')
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const refreshResponse = await axios.post(
          'http://127.0.0.1:8000/api/auth/token/refresh/', // ✅ Use your actual refresh endpoint
          { refresh: refreshToken }
        );

        const newAccessToken = refreshResponse.data.access;
        localStorage.setItem('access_token', newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed → log out
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// 🔑 Named exports (keep your existing usage)
export const login = async (username, password) => {
  const response = await axios.post('http://127.0.0.1:8000/api/auth/login/', {
    username,
    password,
  });
  localStorage.setItem('access_token', response.data.access);
  localStorage.setItem('refresh_token', response.data.refresh);
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

export const getMyGradients = async () => {
  const response = await api.get('/gradients/my_gradients/');
  return response.data;
};

export const getAllGradients = async () => {
  const response = await api.get('/gradients/');
  return response.data;
};

export const getPublicGallery = async () => {
  const response = await api.get('/gradients/public_gallery/');
  return response.data;
};

export const saveGradient = async (gradientData) => {
  const response = await api.post('/gradients/', gradientData);
  return response.data;
};

export const deleteGradient = async (id) => {
  await api.delete(`/gradients/${id}/`);
};


export default api;