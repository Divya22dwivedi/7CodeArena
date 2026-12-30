import axios from "axios";
import toast from "react-hot-toast";

import { store } from "../reduxstore/store"; 
import { logoutUser } from "../authSlice";

let isShowingSessionToast = false;
let isShowing403Toast = false; // ✅ Add this flag for 403

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://7codearena.com/api/",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const currentPath = window.location.pathname;

        // 🚫 403 - Forbidden / Locked
        if (status === 403) {
            if (!isShowing403Toast) {
                isShowing403Toast = true;

                const errorMessage = 
                    error.response?.data?.message || 
                    "🚫 Access Denied: Insufficient privileges.";
                
                toast.error(errorMessage);

                // Reset flag after 2 seconds
                setTimeout(() => {
                    isShowing403Toast = false;
                }, 2000);
            }
        }

        // 🔐 401 - Unauthorized
        if (
            status === 401 &&
            !currentPath.includes("/accounts/login")
        ) {
            const hadSession = localStorage.getItem("hadSession") === "true";

            if (hadSession && !isShowingSessionToast) {
                isShieldingSessionToast = true; // (keeps your existing code logic safe)
                isShowingSessionToast = true;

                toast.error("Session expired. Please log in again.");

                localStorage.removeItem("hadSession");
                localStorage.setItem("logout-event", Date.now().toString());

                store.dispatch(logoutUser());

                setTimeout(() => {
                    window.location.href = "/accounts/login?redirectTo=" + encodeURIComponent(currentPath);
                }, 2000);

                setTimeout(() => {
                    isShowingSessionToast = false;
                }, 3000);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosClient;