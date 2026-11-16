import { Link, useNavigate } from "react-router-dom";

// Navbar shown on every page.
// For now, we always show Login/Signup links.
// In Module 5, we'll swap them for "Dashboard" + "Logout" when logged in.

function Navbar() {
  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-yellow-400">
          PreOrder India 🚀
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="text-gray-300 hover:text-yellow-400 transition text-sm"
          >
            Home
          </Link>
          <Link
            to="/campaigns/new"
            className="text-gray-300 hover:text-yellow-400 transition text-sm"
          >
            Create
          </Link>
          <Link
            to="/dashboard"
            className="text-gray-300 hover:text-yellow-400 transition text-sm"
          >
            Dashboard
          </Link>

          {/* Auth buttons */}
          <Link
            to="/login"
            className="text-sm text-yellow-400 border border-yellow-400 px-3 py-1.5 rounded hover:bg-yellow-400 hover:text-gray-900 transition"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="text-sm bg-yellow-400 text-gray-900 px-3 py-1.5 rounded font-medium hover:bg-yellow-300 transition"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
