import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Update this to your computer's actual Wi-Fi IPv4 address.
// Example: If your computer IP is 192.168.1.5, change below to 'http://192.168.1.5:5000/api'
const getApiUrl = () => {
    // We found your local IP is likely 192.168.241.46
    return 'http://192.168.241.46:5000/api';
};

const API_URL = getApiUrl();

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers['x-auth-token'] = token;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
