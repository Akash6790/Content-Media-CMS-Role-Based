// frontend/src/utils/auth.js
import axios from 'axios';
import { API_BASE } from '../config';

export const api = axios.create({ baseURL: API_BASE });

export const setToken = (token) => localStorage.setItem('token', token);
export const getToken = () => localStorage.getItem('token');
export const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));
export const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location = '/login'; };

api.interceptors.request.use(cfg => {
  const token = getToken();
  if (token) cfg.headers.Authorization = 'Bearer ' + token;
  return cfg;
});

export const getFileUrl = (filePath) => {
  if (!filePath) return null;
  const host = API_BASE.replace(/\/api\/v1\/?$/, '');
  const fp = filePath.startsWith('/') ? filePath : '/' + filePath;
  return host + fp;
};
