import axios, { AxiosInstance } from 'axios';

const BACKEND_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'https://camera-shop.accelerator.htmlacademy.pro';

const REQUEST_TIMEOUT = 5000;

const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
  });

  return api;
};

export default createAPI();
