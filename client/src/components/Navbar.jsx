
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">

                <div className="flex flex-wrap items-center justify-between gap-4">

                    {/* LOGO */}
                    <Link
                        to="/"
                        className="text-2xl font-bold tracking-tight text-indigo-400"
                    >
                        DevCollab<span className="text-white">.</span>
                    </Link>

                    {/* NAVIGATION LINKS */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium">

                        <Link to="/" className="hover:text-indigo-400 transition">
                            Dashboard
                        </Link>

                        <Link to="/projects" className="hover:text-indigo-400 transition">
                            Projects
                        </Link>

                        <Link to="/create-project" className="hover:text-indigo-400 transition">
                            Create Project
                        </Link>

                        <Link to="/my-projects" className="hover:text-indigo-400 transition">
                            My Projects
                        </Link>

                        <Link to="/my-requests" className="hover:text-indigo-400 transition">
                            Requests
                        </Link>

                        <Link to="/bookmarks" className="hover:text-indigo-400 transition">
                            Bookmarks
                        </Link>

                        <Link to="/profile" className="hover:text-indigo-400 transition">
                            Profile
                        </Link>

                    </div>

                    {/* USER ACTIONS */}
                    <div className="flex items-center gap-4">

                        <span className="text-sm text-slate-300 hidden sm:block">
                            {user ? user.fullName : "Guest"}
                        </span>

                        <NotificationBell />

                        <button
                            onClick={logout}
                            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-sm font-semibold transition"
                        >
                            Logout
                        </button>

                    </div>

                </div>

            </div>
        </nav>
    );
};

export default Navbar;
