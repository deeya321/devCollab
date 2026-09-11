import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
const Navbar = () => {
    const { user, logout } = useAuth();
    
    return (
        <nav className="bg-gray-900 text-white shadow-md">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

                <Link
                    to="/"
                    className="text-2xl font-bold text-cyan-400"
                >
                    DevCollab
                </Link>

                <div className="flex items-center gap-6">

                    <Link
                        to="/"
                        className="hover:text-cyan-400 transition"
                    >
                        Dashboard
                    </Link>

                    <Link
                        to="/projects"
                        className="hover:text-cyan-400 transition"
                    >
                        Projects
                    </Link>

                    <Link
                        to="/create-project"
                        className="hover:text-cyan-400 transition"
                    >
                        Create Project
                    </Link>

                    <Link
                        to="/profile"
                        className="hover:text-cyan-400 transition"
                    >
                        Profile
                    </Link>
                    <Link
                        to="/my-requests"
                        className="hover:text-cyan-400"
                    >
                        Requests
                    </Link>
                    <Link
                        to="/my-projects"
                        className="hover:text-cyan-400 transition"
                    >
                        My Projects
                    </Link>
                    <Link
    to="/bookmarks"
    className="hover:text-cyan-400 transition"
>
    Bookmarks
</Link>
                    <div className="flex items-center gap-4">

                        <span className="text-gray-300">

                            {user ? user.fullName : "Guest"}

                        </span>

                        <button onClick={logout}
                            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg"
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