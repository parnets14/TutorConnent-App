import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Backend address
//  - Debug builds talk to the backend running on your PC. "localhost" does not work
//    on a phone or emulator (it points at the device itself), so use the PC's Wi-Fi IP.
//    Run "ipconfig" and update DEV_HOST if your PC's IP changes.
//    The phone and the PC must be on the same Wi-Fi network.
//  - Release builds use the deployed server.
const DEV_HOST = '192.168.1.48';
const BASE_URL = __DEV__
  ? `http://${DEV_HOST}:8000/api`
  : 'https://tutor-backend-g36a.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Attach token to every request
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('wt_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {}
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const url = err.config?.url || '';
    const status = err.response?.status;
    const isPaymentRoute  = url.includes('/payments');
    const isEnquiryDetail = url.includes('/enquiries/') && !url.includes('/admin');

    if (status === 401 && !isPaymentRoute && !isEnquiryDetail) {
      await AsyncStorage.multiRemove(['wt_token', 'wt_user', 'wt_role']);
    }
    return Promise.reject(err);
  }
);

export default api;
export { BASE_URL };
