import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://clientflow-backend-kzt0.onrender.com",
  headers: {
    "Content-Type": "application/json"
  }
});

export default api;