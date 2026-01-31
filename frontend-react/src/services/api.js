import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('caissepro_restaurant_id'); // Optional cleanup
            // Redirect to login if not already there, usually handled by React Router or window.location
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

api.interceptors.request.use((config) => {
    const restaurantId = localStorage.getItem('caissepro_restaurant_id');
    if (restaurantId) {
        config.headers['X-Restaurant-ID'] = restaurantId;
    }
    return config;
});

export default api;
