
import {
    createContext,
    useContext,
    useState,
    useEffect,
} from "react";

import api from "../services/api";
import { createSocketConnection } from "../socket/socket";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const [token, setToken] = useState(
        localStorage.getItem("token") || null
    );

    const [socket, setSocket] = useState(null);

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

    // Fetch logged-in user profile
    useEffect(() => {
        if (token) {
            fetchProfile();
        }
    }, []);

    // Connect Socket.IO whenever token changes
    useEffect(() => {
        if (!token) {
            setSocket(null);
            return;
        }

        const newSocket = createSocketConnection(token);

        setSocket(newSocket);

        return () => {
            newSocket?.disconnect();
        };
    }, [token]);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                socket,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
