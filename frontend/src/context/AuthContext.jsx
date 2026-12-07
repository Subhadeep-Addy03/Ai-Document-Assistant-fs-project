
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [account, setAccount] = useState(() => {
        const savedAccount = localStorage.getItem("account");

        return savedAccount ? JSON.parse(savedAccount) : null;
    });

    const isAuthenticated = Boolean(
        localStorage.getItem("accessToken") && account
    );

    const login = (userData) => {
        setAccount(userData);

        localStorage.setItem(
            "account",
            JSON.stringify(userData)
        );
    };

    const logout = () => {
        setAccount(null);

        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("account");
    };

    return (
        <AuthContext.Provider
            value={{
                account,
                isAuthenticated,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
