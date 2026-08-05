import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);

    const [token, setToken] = useState(
        localStorage.getItem("token") || null
    );

    const login = (userData, jwtToken) => {

        setUser(userData);

        setToken(jwtToken);

        localStorage.setItem("token", jwtToken);

    };

    const logout = () => {

        setUser(null);

        setToken(null);

        localStorage.removeItem("token");

    };

    const fetchProfile = async () => {

    try {

        const res = await api.get("/users/me");

        setUser(res.data.user);

    } catch (error) {

        console.log(error);

        logout();

    }

};
useEffect(() => {

    if (token) {

        fetchProfile();

    }

}, []);

    return (

        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                logout,
            }}
        >

            {children}

        </AuthContext.Provider>

    );

};

export const useAuth = () => useContext(AuthContext);