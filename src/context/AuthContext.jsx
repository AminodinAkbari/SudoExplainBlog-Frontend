import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { setAuthToken } from "../api/interceptors";

const AuthContext = createContext(null);

const STORAGE_ACCESS = "blog_access_token";
const STORAGE_REFRESH = "blog_refresh_token";
const STORAGE_USER = "blog_user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [accessToken, setAccessToken] = useState(() => {
    return localStorage.getItem(STORAGE_ACCESS) || null;
  });

  const [refreshToken, setRefreshToken] = useState(() => {
    return localStorage.getItem(STORAGE_REFRESH) || null;
  });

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
    setRefreshToken(refresh);
    localStorage.setItem(STORAGE_ACCESS, access);
    localStorage.setItem(STORAGE_REFRESH, refresh);
    localStorage.setItem(STORAGE_USER, JSON.stringify({ username }));
    setAuthToken(access);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem(STORAGE_ACCESS);
    localStorage.removeItem(STORAGE_REFRESH);
    localStorage.removeItem(STORAGE_USER);
    setAuthToken(null);
  }, []);

  /** Called by the refresh interceptor when a new access token is fetched */
  const updateAccessToken = useCallback((newAccess) => {
    setAccessToken(newAccess);
    localStorage.setItem(STORAGE_ACCESS, newAccess);
    setAuthToken(newAccess);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        login,
        logout,
        updateAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
