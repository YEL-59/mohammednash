import { createContext, useContext, useEffect, useState, useCallback } from "react";
import axiosInstance from "@/lib/axiosInstance";

const AuthContext = createContext();

// Cookie helper functions
const setCookie = (name, value, days = 7) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`;
};

const getCookie = (name) => {
  if (typeof document === 'undefined') return null;
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

const deleteCookie = (name) => {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [pendingUser, setPendingUser] = useState(null); // Store email temporarily for OTP
  const [isLoading, setIsLoading] = useState(true);

  const performLogoutCleanup = useCallback(() => {
    localStorage.removeItem("auth_user");
    deleteCookie('auth_token');
    setUser(null);
    setPendingUser(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('cartUpdated'));
    }
  }, []);

  const forceLogout = useCallback(() => {
    performLogoutCleanup();
  }, [performLogoutCleanup]);

  // Load user from localStorage and cookie on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const authToken = getCookie('auth_token');
        const stored = localStorage.getItem("auth_user");
        if (stored && authToken) {
          const userData = JSON.parse(stored);
          setUser(userData);
          // Dispatch cart update event to show user's cart items in navbar
          setTimeout(() => {
            window.dispatchEvent(new Event('cartUpdated'));
          }, 100);
        } else if (!authToken) {
          // If no cookie token, clear localStorage
          localStorage.removeItem("auth_user");
        }
      } catch (error) {
        console.error("AuthContext - Error loading user:", error);
        localStorage.removeItem("auth_user");
        deleteCookie('auth_token');
      }
      setIsLoading(false);
    };

    loadUser();
  }, []);

  // NOTE: Removed periodic order-status-based cart cleanup. Cart cleanup should
  // happen immediately when an order is placed (see checkout page). Leaving
  // this effect out prevents unintended deletions based on background checks.
  const saveUser = (data) => {
    console.log("AuthContext - Saving user:", data);
    setUser(data);
    localStorage.setItem("auth_user", JSON.stringify(data));

    // Save token to cookie for middleware access
    if (data.token) {
      setCookie('auth_token', data.token, 7); // 7 days expiry
    }
  };

  // Signup handler (stores email in pendingUser if successful)
  const signup = async ({ name, email, password, password_confirmation, terms_and_conditions }) => {
    const res = await axiosInstance.post("/user-signup", {
      name,
      email,
      password,
      password_confirmation,
      terms_and_conditions,
    });

    // If registration is accepted, store email for OTP verification
    if (res.data?.status === true || res.data?.code === 202) {
      setPendingUser({ email });
    }

    return res.data;
  };

  // OTP verification handler
  const verifyOtp = async ({ email, otp }) => {
    const res = await axiosInstance.post("/verify/email/otp", {
      email,
      otp,
    });

    // On success, store user and token
    if (res.data?.status) {
      const data = {
        ...res.data.data.user,
        token: res.data.data.token,
      };
      saveUser(data);
      setPendingUser(null);
      // Dispatch cart update event to show user's cart items in navbar
      setTimeout(() => {
        window.dispatchEvent(new Event('cartUpdated'));
      }, 100);
    }

    return res.data;
  };

  // Login handler
  const login = async ({ email, password }) => {
    try {
      const res = await axiosInstance.post("/user-login", { email, password });

      if (res.data?.status) {
        saveUser(res.data.data);
        // Dispatch cart update event to show user's cart items in navbar
        setTimeout(() => {
          window.dispatchEvent(new Event('cartUpdated'));
        }, 100);
      }

      return res.data;
    } catch (error) {
      // Handle specific error codes
      if (error.response) {
        const { status, data } = error.response;
        if (status === 404) {
          return {
            status: false,
            message: "User not found with this email.",
            data: {},
            code: 404
          };
        } else if (status === 401) {
          return {
            status: false,
            message: "Invalid entered password",
            data: {},
            code: 401
          };
        } else {
          return {
            status: false,
            message: "An error occurred during login. Please try again.",
            data: {},
            code: status
          };
        }
      } else {
        return {
          status: false,
          message: "Network error. Please check your connection and try again.",
          data: {},
          code: 0
        };
      }
    }
  };

  // Update user handler
  const updateUser = (updatedUserData) => {
    try {
      const currentAuthUser = localStorage.getItem("auth_user");
      if (currentAuthUser) {
        const authUser = JSON.parse(currentAuthUser);
        const updatedAuthUser = {
          ...authUser,
          ...updatedUserData,
          // Preserve token
          token: authUser.token
        };

        setUser(updatedAuthUser);
        localStorage.setItem("auth_user", JSON.stringify(updatedAuthUser));

        console.log("AuthContext - User updated:", updatedAuthUser);
      }
    } catch (error) {
      console.error("AuthContext - Error updating user:", error);
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      const authUser = localStorage.getItem("auth_user");
      const token = authUser ? JSON.parse(authUser).token : null;

      if (token) {
        await axiosInstance.post("/user-logout", {}, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
      } else {
        await axiosInstance.post("/user-logout");
      }
    } catch (err) {
      console.warn("Logout failed:", err);
    }

    // Clear auth data but keep user-specific cart in localStorage
    performLogoutCleanup();
  };

  // Automatically log out when API returns unauthorized or when token disappears
  useEffect(() => {
    const responseInterceptor = axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error?.response?.status;
        if (status === 401 || status === 419 || status === 440) {
          forceLogout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axiosInstance.interceptors.response.eject(responseInterceptor);
    };
  }, [forceLogout]);

  useEffect(() => {
    if (typeof window === 'undefined' || !user) return;

    const checkTokenPresence = () => {
      const token = getCookie('auth_token');
      if (!token) {
        forceLogout();
      }
    };

    const handleStorage = (event) => {
      if (event.key === 'auth_user' && !event.newValue) {
        forceLogout();
      }
    };

    checkTokenPresence();
    const intervalId = window.setInterval(checkTokenPresence, 60_000);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('storage', handleStorage);
    };
  }, [user, forceLogout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        pendingUser,
        isLoading,
        signup,
        verifyOtp,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook to access auth context
export const useAuth = () => useContext(AuthContext);
