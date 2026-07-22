import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'https://localhost:5001/api',
});

// Request Interceptor: Attach Token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Response Interceptor: Global Error Handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.errors?.[0] || 'Something went wrong';

        // Check if the failing request was the login request
        const isLoginRequest = error.config?.url?.includes('/auth/login');

        // Show toast for all errors EXCEPT login errors
        // (because AuthContext already shows a toast for login errors)
        if (!isLoginRequest) {
            toast.error(message);
        }

        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
            // Only clear storage and hard redirect if it's NOT a login request
            if (!isLoginRequest) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
            // If it IS a login request, do nothing here.
            // Let the error pass down to AuthContext/Login.jsx to show the inline error and toast.
        }

        return Promise.reject(error);
    }
);

export default api;