import React, { createContext, useContext, useEffect, useMemo } from "react";
import axios from "axios";
import { useSelector, useDispatch } from 'react-redux';
import { setUser, setToken, setLoading, logout as reduxLogout, updateWalletBalance as reduxUpdateBalance } from '../store/slices/authSlice';
import { toggleLoginModal } from '../store/slices/uiSlice';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const dispatch = useDispatch();
    const { user, token, loading } = useSelector(state => state.auth);
    const { isLoginModalOpen } = useSelector(state => state.ui);

    const api = useMemo(() => {
        const instance = axios.create({
            baseURL: import.meta.env.VITE_API_BASE_URL,
            timeout: 10000,
        });

        instance.interceptors.request.use(
            (config) => {
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        instance.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;
                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;
                    try {
                        const refreshToken = localStorage.getItem("refreshToken");
                        if (!refreshToken) throw new Error("No refresh token");
                        
                        const refreshResponse = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/refresh-token`, {
                            refreshToken
                        });
                        
                        const { token: newAccessToken } = refreshResponse.data.data;
                        dispatch(setToken(newAccessToken));
                        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                        return instance(originalRequest);
                    } catch (refreshError) {
                        logout(); 
                        return Promise.reject(refreshError);
                    }
                }
                return Promise.reject(error);
            }
        );

        return instance;
    }, [token, dispatch]);

    useEffect(() => {
        const verifyUser = async () => {
            if (token) {
                dispatch(setLoading(true));
                try {
                    const response = await api.get("/users/me");
                    dispatch(setUser(response.data.data));
                } catch (error) {
                    console.error("Sanctuary Error: Session Expired", error);
                    logout();
                }
            } else {
                dispatch(setLoading(false));
            }
        };
        verifyUser();
    }, [token, api, dispatch]);

    const login = async (phone) => {
        return await api.post("/auth/send-otp", { phone }).then(res => res.data);
    };

    const verifyOtp = async (phone, otp) => {
        const response = await api.post("/auth/verify-otp", { phone, otp });
        const { token: newToken, refreshToken: newRefreshToken, user: userData } = response.data.data;
        
        dispatch(setToken(newToken));
        localStorage.setItem("refreshToken", newRefreshToken);
        dispatch(setUser(userData));
        
        return response.data.data;
    };

    const logout = () => {
        dispatch(reduxLogout());
    };

    const updateWalletBalance = (newBalance) => {
        dispatch(reduxUpdateBalance(newBalance));
    };

    const setAuthUser = (userData) => {
        dispatch(setUser(userData));
    };

    const setIsLoginModalOpen = (isOpen) => {
        dispatch(toggleLoginModal(isOpen));
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            loading, 
            login, 
            verifyOtp, 
            logout, 
            updateWalletBalance, 
            api, 
            token, 
            isLoginModalOpen, 
            setIsLoginModalOpen,
            setAuthUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
