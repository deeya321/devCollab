import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    
    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post("/auth/login", { email, password });
             login(
                response.data.user,
                response.data.token
            );
            navigate("/");
        } catch (error) {
            error.response?.data?.message || "Login Failed"
        }
    };

    return (

        <div className="min-h-screen flex items-center justify-center bg-gray-900">

            <div className="bg-gray-800 p-8 rounded-xl shadow-lg w-96">

                <h1 className="text-3xl font-bold text-center text-cyan-400 mb-6">
                    Login
                </h1>

                <form onSubmit={handleLogin}  className="space-y-4">

                    <input
                        type="email"
                        placeholder="Email"
                        className="w-full p-3 rounded bg-gray-700 text-white outline-none"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        className="w-full p-3 rounded bg-gray-700 text-white outline-none"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <button
                        className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-3 rounded-lg"
                    >
                        Login
                    </button>

                </form>

            </div>

        </div>

    );

};

export default Login;