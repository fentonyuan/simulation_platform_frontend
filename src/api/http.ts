import axios from "axios";

export const http = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 30000
});

http.interceptors.response.use(
  response => response,
  error => {
    console.error("API Error:", error);
    return Promise.reject(error);
  }
);