import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState(() => {
        return JSON.parse(localStorage.getItem("auth")) || {
            user: null,
            token: null,
            role: null
        };
    });

    function login(data) {
        const value = {
            user: data.user,
            token: data.token,
            role: data.role
        };

        setAuth(value);
        localStorage.setItem("auth", JSON.stringify(value));
    }

    function logout() {
        setAuth({
            user: null,
            token: null,
            role: null
        });

        localStorage.removeItem("auth");
    }

    return (
        <AuthContext.Provider value={{ ...auth, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}