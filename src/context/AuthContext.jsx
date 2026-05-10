import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { setAuthToken } from "../api/interceptors";
import { fetchCurrentUser } from "../api/user";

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

  // sync token header with axios
  useEffect(() => {
    if (accessToken) setAuthToken(accessToken);
    else setAuthToken(null);
  }, [accessToken]);

  // fetch /me/ and store the complete profile
  const loadProfile = useCallback(async (token) => {
    try {
      // we need a temporary way to make authenticated request without global axios
      // but the global header is already set after we call setAuthToken
      // So we can just call fetchCurrentUser which uses the shared api instance.
      const profile = await fetchCurrentUser();
      setUser(profile);
      localStorage.setItem(STORAGE_USER, JSON.stringify(profile));
    } catch (err) {
      console.error("Failed to load profile, logging out.");
      // if profile fetch fails, token might be invalid – log out
      setUser(null);
      localStorage.removeItem(STORAGE_ACCESS);
      localStorage.removeItem(STORAGE_REFRESH);
      localStorage.removeItem(STORAGE_USER);
    }
  }, []);

  // On mount, if we have a token, load the profile
  useEffect(() => {
    if (accessToken) {
      loadProfile(accessToken);
    }
  }, []); // run once on mount

  const login = useCallback(async (username, access, refresh) => {
    setAccessToken(access);
    setRefreshToken(refresh);
    localStorage.setItem(STORAGE_ACCESS, access);
    localStorage.setItem(STORAGE_REFRESH, refresh);
    setAuthToken(access);

    // Wait for profile fetch, then set user
    // Fetch the full profile (the token is already set)
    try {
      const profile = await fetchCurrentUser();
      setUser(profile);
      localStorage.setItem(STORAGE_USER, JSON.stringify(profile));
    } catch (err) {
      // If profile fetch fails, still set a minimal user so UI doesn't crash
      setUser({ username });
      localStorage.setItem(STORAGE_USER, JSON.stringify({ username }));
    }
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

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const newUser = { ...prev, ...updates };
      localStorage.setItem(STORAGE_USER, JSON.stringify(newUser));
      return newUser;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, accessToken, refreshToken, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
