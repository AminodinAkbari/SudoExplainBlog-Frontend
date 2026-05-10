import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SearchBar from "./SearchBar";
import { ROUTES } from "../config";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutPhase, setLogoutPhase] = useState("idle"); // 'idle' | 'disconnect' | 'chars' | 'done'
  const [symbols, setSymbols] = useState("");

  const handleLogout = () => {
    setDropdownOpen(false);
    setLogoutPhase("disconnect");
    setSymbols("");

    // Phase 1: show disconnect + alert for 1.5s
    setTimeout(() => {
      setLogoutPhase("chars");
      // Start typing symbols
      const chars = ["$", "@", "#"];
      chars.forEach((char, i) => {
        setTimeout(() => {
          setSymbols((prev) => prev + char);
        }, i * 300);
      });
    }, 1500);

    // Phase 2: after symbols done, show button
    setTimeout(() => {
      logout();
      setLogoutPhase("done");
      setSymbols("");
    }, 2700); // 1.5s + 1.2s
  };

  return (
    <nav className="bg-surface border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex-shrink-0">
            <Link
              to={ROUTES.HOME}
              className="text-2xl font-bold text-accent hover:text-accent-hover"
            >
              &gt;_ blog
            </Link>
          </div>

          {/* Search – desktop */}
          <div className="hidden sm:flex flex-1 justify-center px-6">
            <SearchBar />
          </div>

          {/* Right side */}
          <div className="flex-shrink-0 flex items-center gap-3">
            <Link
              to={ROUTES.POSTS}
              className="text-sm font-medium text-text-primary hover:text-accent border border-border hover:border-accent px-4 py-2 rounded-full transition-colors"
            >
              All Posts
            </Link>

            {user?.is_staff && (
              <Link
                to={ROUTES.DASHBOARD}
                className="text-sm font-medium text-text-primary hover:text-accent border border-border hover:border-accent px-4 py-2 rounded-full transition-colors"
              >
                Dashboard
              </Link>
            )}

            {logoutPhase !== "idle" && logoutPhase !== "done" ? (
              /* ---------- Logout animation ---------- */
              <div className="relative flex items-center">
                {logoutPhase === "disconnect" && (
                  <>
                    <span className="text-sm font-mono text-accent border border-accent/40 px-4 py-2 rounded-full animate-pulse flex items-center gap-2">
                      <span className="inline-block w-2 h-2 bg-accent rounded-full animate-ping" />
                      Disconnecting...
                    </span>
                    <div className="absolute top-full right-0 mt-2 bg-surface border border-accent/30 rounded-lg px-3 py-2 text-xs text-accent shadow-lg z-50 animate-fade-in-up">
                      <span className="font-mono">
                        &gt; system logout initiated
                      </span>
                      <br />
                      <span className="font-mono">
                        &gt; clearing session...
                      </span>
                    </div>
                  </>
                )}
                {logoutPhase === "chars" && (
                  <div className="relative">
                    <span className="text-sm font-mono text-accent border border-accent/40 px-4 py-2 rounded-full">
                      {symbols.split("").map((ch, i) => (
                        <span
                          key={i}
                          className="animate-fade-in-up inline-block"
                        >
                          {ch}
                        </span>
                      ))}
                      <span className="animate-pulse ml-1">▌</span>
                    </span>
                  </div>
                )}
              </div>
            ) : user ? (
              /* ---------- Logged in ---------- */
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="text-sm font-medium text-accent border border-accent/40 hover:border-accent px-4 py-2 rounded-full transition-colors flex items-center gap-1"
                >
                  @{user.username}
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-lg shadow-xl z-50 py-1">
                    <Link
                      to={ROUTES.PROFILE}
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-text-primary hover:bg-background transition-colors"
                    >
                      <span className="font-mono">$</span> Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-background transition-colors flex items-center gap-2"
                    >
                      <span className="font-mono">#</span> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* --- Logged out (login button) --- */
              <Link
                to={ROUTES.LOGIN}
                className={`text-sm font-medium text-text-primary hover:text-accent border border-border hover:border-accent px-4 py-2 rounded-full transition-colors ${
                  logoutPhase === "done" ? "animate-fade-in-up" : ""
                }`}
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>

        {/* Search – mobile */}
        <div className="sm:hidden pb-3">
          <SearchBar />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
