import { Link } from "react-router-dom";
import { ROUTES } from "../config";

import SearchBar from "./SearchBar";

const Navbar = () => {
  return (
    <nav className="bg-surface border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand (home link) */}
          <div className="flex-shrink-0">
            <Link
              to={ROUTES.HOME}
              className="text-2xl font-bold text-accent hover:text-accent-hover"
            >
              &gt;_ blog
            </Link>
          </div>

          {/* Center: Search (placeholder for now) */}
          <div className="hidden sm:flex flex-1 justify-center px-6">
            <SearchBar />
          </div>

          {/* Right: Navigation links */}
          <div className="flex-shrink-0 flex items-center gap-3">
            <Link
              to={ROUTES.POSTS}
              className="text-sm font-medium text-text-primary hover:text-accent border border-border hover:border-accent px-4 py-2 rounded-full transition-colors"
            >
              All Posts
            </Link>
            <Link
              to={ROUTES.LOGIN}
              className="text-sm font-medium text-text-primary hover:text-accent border border-border hover:border-accent px-4 py-2 rounded-full transition-colors"
            >
              Login / Register
            </Link>
          </div>
        </div>

        {/* Mobile search (shown only below sm) */}
        <div className="sm:hidden pb-3">
          <SearchBar />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
