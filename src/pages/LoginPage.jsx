import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { loginRequest, registerRequest } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { ROUTES } from "../config";

const MAX_EMAIL = 150;
const MAX_USERNAME = 30;
const MAX_PASSWORD = 128;

const LoginPage = () => {
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || ROUTES.HOME;

  const [activeTab, setActiveTab] = useState("login");
  const navigate = useNavigate();
  const { login } = useAuth();

  // Login fields
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginShowPassword, setLoginShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Register fields
  const [regEmail, setRegEmail] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPassword2, setRegPassword2] = useState("");
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [regShowPassword2, setRegShowPassword2] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  // ---- Login handler ----
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      const data = await loginRequest(loginUsername, loginPassword);
      login(loginUsername, data.access, data.refresh);
      navigate(redirectTo); // ← go back where you were
    } catch (err) {
      const msg = err.response?.data?.detail || "Login failed.";
      setLoginError(msg);
    } finally {
      setLoginLoading(false);
    }
  };

  // ---- Register handler (with auto-login) ----
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegLoading(true);
    setRegError("");
    setRegSuccess("");

    try {
      await registerRequest(regUsername, regEmail, regPassword, regPassword2);
      setRegSuccess("Account created. Logging you in…");
      setRegLoading(false);

      // Delay to show message, then auto-login
      setTimeout(async () => {
        try {
          const data = await loginRequest(regUsername, regPassword);
          login(regUsername, data.access, data.refresh);
          navigate(redirectTo); // ← also redirect back
        } catch (loginErr) {
          // fallback to login tab with error
          setRegSuccess("");
          setActiveTab("login");
          setLoginUsername(regUsername);
          setLoginError("Auto-login failed. Please log in manually.");
        }
      }, 2000);
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const firstField = Object.keys(data)[0];
        setRegError(`${firstField}: ${data[firstField]}`);
      } else {
        setRegError("Registration failed.");
      }
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-background px-4">
      {/* Terminal window */}
      <div className="w-full max-w-lg bg-surface border-2 border-accent/50 rounded-xl shadow-2xl shadow-accent/20 animate-border-glow overflow-hidden">
        {/* Title bar */}
        <div className="flex items-center bg-background px-5 py-3 border-b border-border">
          <div className="flex space-x-2 mr-4">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <div className="flex-1 text-center text-sm font-mono text-text-secondary">
            &gt;_ {activeTab === "login" ? "login" : "register"}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                setActiveTab("login");
                setRegSuccess("");
              }}
              className={`text-xs px-2 py-1 rounded font-mono ${
                activeTab === "login"
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              login
            </button>
            <button
              onClick={() => {
                setActiveTab("register");
                setLoginError("");
              }}
              className={`text-xs px-2 py-1 rounded font-mono ${
                activeTab === "register"
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              register
            </button>
          </div>
        </div>

        {/* Terminal body */}
        <div className="bg-background p-6 font-mono text-lg min-h-[420px] flex flex-col">
          {/* Internet blackout message */}
          {activeTab === "register" && (
            <div className="mb-4 text-xs font-bold bg-red-400 border border-border rounded-lg px-3 py-2 bg-background flex items-center gap-2">
              <span className="text-accent">⚫</span>
              Internet blackout in Iran. No email verification required.
            </div>
          )}

          {activeTab === "login" ? (
            /* ========== LOGIN TAB ========== */
            <form
              onSubmit={handleLogin}
              className="space-y-4 flex-1 flex flex-col"
            >
              <div className="flex items-baseline">
                <span className="text-accent mr-2">$</span>
                <span className="text-text-primary">username:</span>
                <input
                  type="text"
                  autoComplete="username"
                  value={loginUsername}
                  maxLength={MAX_USERNAME}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="flex-1 ml-2 bg-transparent border-none outline-none text-accent caret-accent placeholder-text-secondary"
                  placeholder="admin"
                  autoFocus
                />
              </div>
              <div className="flex items-baseline">
                <span className="text-accent mr-2">$</span>
                <span className="text-text-primary">password:</span>
                <input
                  type={loginShowPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={loginPassword}
                  maxLength={MAX_PASSWORD}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="flex-1 ml-2 bg-transparent border-none outline-none text-accent caret-accent placeholder-text-secondary"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setLoginShowPassword(!loginShowPassword)}
                  className="ml-2 text-text-secondary hover:text-accent cursor-pointer text-sm"
                >
                  {loginShowPassword ? "Hide" : "👁"}
                </button>
              </div>
              <button type="submit" className="hidden" />
              <div className="text-xs text-text-secondary mt-2">
                Press Enter to submit
              </div>
              {loginError && (
                <div className="text-red-400 text-sm mt-2">{loginError}</div>
              )}
              {loginLoading && (
                <div className="text-accent text-sm mt-2">
                  Authenticating...
                </div>
              )}
            </form>
          ) : (
            /* ========== REGISTER TAB ========== */
            <form
              onSubmit={handleRegister}
              className="space-y-4 flex-1 flex flex-col"
            >
              <div className="flex items-baseline">
                <span className="text-accent mr-2">$</span>
                <span className="text-text-primary">email:</span>
                <input
                  type="email"
                  value={regEmail}
                  maxLength={MAX_EMAIL}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="flex-1 ml-2 bg-transparent border-none outline-none text-accent caret-accent placeholder-text-secondary"
                  placeholder="user@example.com"
                  autoFocus
                />
              </div>
              <div className="flex items-baseline">
                <span className="text-accent mr-2">$</span>
                <span className="text-text-primary">username:</span>
                <input
                  type="text"
                  value={regUsername}
                  maxLength={MAX_USERNAME}
                  onChange={(e) => setRegUsername(e.target.value)}
                  className="flex-1 ml-2 bg-transparent border-none outline-none text-accent caret-accent placeholder-text-secondary"
                  placeholder="admin"
                />
              </div>
              <div className="flex items-baseline">
                <span className="text-accent mr-2">$</span>
                <span className="text-text-primary">password:</span>
                <input
                  type={regShowPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={regPassword}
                  maxLength={MAX_PASSWORD}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="flex-1 ml-2 bg-transparent border-none outline-none text-accent caret-accent placeholder-text-secondary"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setRegShowPassword(!regShowPassword)}
                  className="ml-2 text-text-secondary hover:text-accent cursor-pointer text-sm"
                >
                  {regShowPassword ? "Hide" : "👁"}
                </button>
              </div>
              <div className="flex items-baseline">
                <span className="text-accent mr-2">$</span>
                <span className="text-text-primary">confirm:</span>
                <input
                  type={regShowPassword2 ? "text" : "password"}
                  autoComplete="new-password"
                  value={regPassword2}
                  maxLength={MAX_PASSWORD}
                  onChange={(e) => setRegPassword2(e.target.value)}
                  className="flex-1 ml-2 bg-transparent border-none outline-none text-accent caret-accent placeholder-text-secondary"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setRegShowPassword2(!regShowPassword2)}
                  className="ml-2 text-text-secondary hover:text-accent cursor-pointer text-sm"
                >
                  {regShowPassword2 ? "Hide" : "👁"}
                </button>
              </div>
              <button type="submit" className="hidden" />
              <div className="text-xs text-text-secondary mt-2">
                Press Enter to submit
              </div>
              {regSuccess && (
                <div className="text-accent text-sm mt-2">{regSuccess}</div>
              )}
              {regError && (
                <div className="text-red-400 text-sm mt-2">{regError}</div>
              )}
              {regLoading && (
                <div className="text-accent text-sm mt-2">
                  Creating account...
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
