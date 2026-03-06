import axios from "axios";

// 📌 Create a reusable Axios instance
// This centralizes your API config — base URL, headers, interceptors.
// Every API call in the app should use this instance instead of raw `axios`.
const apiClient = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 seconds
});

// ── Request Interceptor ─────────────────────────────────────────────
// Runs BEFORE every request is sent.
// Great for attaching auth tokens, logging, etc.
apiClient.interceptors.request.use(
  (config) => {
    // 💡 Example: attach a token from localStorage
    // const token = localStorage.getItem("token");
    // if (token) config.headers.Authorization = `Bearer ${token}`;

    console.log(`📤 [${config.method?.toUpperCase()}] ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ── Response Interceptor ────────────────────────────────────────────
// Runs AFTER every response is received.
// Great for global error handling (e.g. auto-logout on 401).
apiClient.interceptors.response.use(
  (response) => {
    console.log(`📥 [${response.status}] ${response.config.url}`);
    return response;
  },
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      console.error("🔒 Unauthorized — redirect to login");
      // window.location.href = "/login";
    }

    if (status === 500) {
      console.error("💥 Server error — something went wrong");
    }

    return Promise.reject(error);
  }
);

export default apiClient;
