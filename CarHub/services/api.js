import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Your computer's Wi-Fi IP address — must be on the same network as your phone
const API_URL = 'http://192.168.241.46:5000/api';

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});

api.interceptors.request.use(
    async (config) => {
        try {
            const token = await SecureStore.getItemAsync('token');
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
        } catch (e) {
            console.warn('Could not read token from SecureStore', e);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
