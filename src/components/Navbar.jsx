import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SearchBar from "./SearchBar";
import { ROUTES } from "../config";
import { fetchCategories } from "../api/categories";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  // ---- User menu ----
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // ---- Logout animation ----
  const [logoutPhase, setLogoutPhase] = useState("idle");
  const [symbols, setSymbols] = useState("");

  // ---- Browse dropdown state ----
  const [browseOpen, setBrowseOpen] = useState(false);
  const browseTimerRef = useRef(null);

  // ---- Categories (loaded once) ----
  const [categories, setCategories] = useState([]);
  const [categoriesVisible, setCategoriesVisible] = useState(false);

  // ---- Theme ----
  const { theme, toggleTheme } = useTheme();

  // Load categories on mount
  useEffect(() => {
    fetchCategories()
      .then((data) =>
        setCategories(Array.isArray(data) ? data : data.results || []),
      )
      .catch(() => {});
  }, []);

  const browseLeave = () => {
    browseTimerRef.current = setTimeout(() => {
      setBrowseOpen(false);
      setCategoriesVisible(false);
    }, 200);
  };

  const browseEnter = () => {
    clearTimeout(browseTimerRef.current);
    setBrowseOpen(true);
  };

  // ---- Logout animation (unchanged) ----
  const handleLogout = () => {
    setDropdownOpen(false);
    setLogoutPhase("disconnect");
    setSymbols("");
    setTimeout(() => {
      setLogoutPhase("chars");
      const chars = ["$", "@", "#"];
      chars.forEach((char, i) => {
        setTimeout(() => {
          setSymbols((prev) => prev + char);
        }, i * 300);
      });
    }, 1500);
    setTimeout(() => {
      logout();
      setLogoutPhase("done");
      setSymbols("");
    }, 2700);
  };

  return (
    <nav className="bg-surface border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-6">
          {/* ---------- Brand ---------- */}
          <div className="flex-shrink-0">
            <Link
              to={ROUTES.HOME}
              className="text-2xl font-bold text-accent hover:text-accent-hover tracking-tight"
            >
              &gt;_ Sudo Explain
            </Link>
          </div>

          {/* ---------- Search (desktop) ---------- */}
          <div className="hidden sm:flex flex-1 justify-center max-w-2xl mx-auto">
            <SearchBar />
          </div>

          {/* ---------- Right section ---------- */}
          <div className="flex-shrink-0 flex items-center gap-6 text-sm font-medium">
            {/* Browse dropdown (All Posts + Categories) */}
            <div
              className="relative"
              onMouseEnter={browseEnter}
              onMouseLeave={browseLeave}
            >
              <span className="text-text-primary hover:text-accent cursor-default transition-colors">
                Browse
              </span>

              {browseOpen && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-surface border border-border rounded-lg shadow-xl z-50 py-2 animate-fade-in-up">
                  {/* All Posts */}
                  <Link
                    to={ROUTES.POSTS}
                    onClick={() => setBrowseOpen(false)}
                    className="block px-4 py-2 text-sm text-text-primary hover:bg-background transition-colors"
                  >
                    All Posts
                  </Link>

                  {/* Categories – now a toggleable inline list, no flyout */}
                  <div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCategoriesVisible(!categoriesVisible);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2 text-sm text-text-primary hover:bg-background transition-colors"
                    >
                      <span>Categories</span>
                      <svg
                        className={`w-4 h-4 transition-transform ${categoriesVisible ? "rotate-90" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>

                    {categoriesVisible && (
                      <div className="pl-1 pr-1 pb-2 border-t border-border">
                        {categories.map((cat) => (
                          <Link
                            key={cat.slug}
                            to={`/posts?category=${cat.slug}`}
                            onClick={() => setBrowseOpen(false)}
                            className="block px-4 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:bg-background transition-colors rounded"
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Dashboard (staff only) */}
            {user?.is_staff && (
              <Link
                to={ROUTES.DASHBOARD}
                className="text-text-primary hover:text-accent transition-colors"
              >
                Dashboard
              </Link>
            )}

            {/* User area (login/logout/profile) */}
            {logoutPhase !== "idle" && logoutPhase !== "done" ? (
              /* ---- Logout animation ---- */
              <div className="relative flex items-center">
                {logoutPhase === "disconnect" && (
                  <>
                    <span className="text-sm font-mono text-accent animate-pulse flex items-center gap-2">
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
                    <span className="text-sm font-mono text-accent">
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
              /* ---- Logged in ---- */
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="text-accent hover:text-accent-hover flex items-center gap-1 transition-colors"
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
                  <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-lg shadow-xl z-50 py-1 animate-fade-in-up">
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
              /* ---- Logged out ---- */
              <Link
                to={`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`}
                className={`...`}
              >
                Login / Register
              </Link>
            )}

            <button
              onClick={toggleTheme}
              className="text-text-secondary hover:text-accent transition-colors p-1"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                /* Sun icon */
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              ) : (
                /* Moon icon */
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
            </button>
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
