import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || "http://localhost:5000",
    withCredentials: true
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem("name");
            localStorage.removeItem("userId");
            window.location.href = "/";
        }
        return Promise.reject(error);
    }
);

export default api;