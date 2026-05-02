import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { setAuthToken } from "../api/interceptors";

const AuthContext = createContext(null);

const STORAGE_KEY = "blog_access_token";
const USER_KEY = "blog_user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    // Restore user from localStorage on first load
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [accessToken, setAccessToken] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || null;
  });

  // Whenever we have a token, set the Axios header
  useEffect(() => {
    if (accessToken) {
      setAuthToken(accessToken);
    } else {
      setAuthToken(null);
    }
  }, [accessToken]);

  const login = useCallback((username, access, refresh) => {
    setUser({ username });
    setAccessToken(access);
    // Persist to localStorage
    localStorage.setItem(STORAGE_KEY, access);
    localStorage.setItem(USER_KEY, JSON.stringify({ username }));
    setAuthToken(access);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_KEY);
    setAuthToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
