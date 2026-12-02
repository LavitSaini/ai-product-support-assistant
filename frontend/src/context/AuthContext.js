import { createContext, useContext, useEffect, useState } from "react";
import { getToken, removeToken } from "../services/tokenStorage";
import { checkAuthentication } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check saved token when app starts
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const savedToken = await getToken();

        if (savedToken) {
          setToken(savedToken);
          const user = await checkAuthentication();
          setUser(user);
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Called after successful login or registration
  const signIn = (authToken, userData = null) => {
    setToken(authToken);
    setUser(userData);
  };

  // Logout
  const signOut = async () => {
    await removeToken();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token),
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
