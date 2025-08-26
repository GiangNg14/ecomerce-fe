import axios from 'axios';
import Cookies from 'js-cookie';

const axiosClient = axios.create({
  baseURL: 'http://localhost:4545/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Gắn token cho mọi request
axiosClient.interceptors.request.use(
  (config) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (err) => Promise.reject(err)
);

// Client riêng cho refresh để tránh lặp
const refreshClient = axios.create({
  baseURL: 'http://localhost:4545/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// KHÔNG retry cho các request không an toàn (tạo đơn / thanh toán)
const isUnsafeRetry = (cfg = {}) => {
  const method = (cfg.method || '').toLowerCase();
  const url = cfg.url || '';
  if (method !== 'post') return false;
  return /\/orders(?:$|\/)/i.test(url) || /\/payment\//i.test(url);
};

axiosClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err?.config || {};
    const status = err?.response?.status;

    // Tránh retry tạo đơn/thanh toán
    if (isUnsafeRetry(originalRequest)) {
      return Promise.reject(err);
    }

    // Refresh token 1 lần
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = Cookies.get('refreshToken');
      if (!refreshToken) {
        Cookies.remove('token');
        Cookies.remove('refreshToken');
        return Promise.reject(err);
      }
      try {
        const res = await refreshClient.post('/refresh-token', { token: refreshToken });
        const newAccessToken = res?.data?.accessToken;
        if (!newAccessToken) throw new Error('No accessToken');

        Cookies.set('token', newAccessToken);
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return axiosClient(originalRequest);
      } catch (e) {
        Cookies.remove('token');
        Cookies.remove('refreshToken');
        return Promise.reject(e);
      }
    }

    return Promise.reject(err);
  }
);

export default axiosClient;
