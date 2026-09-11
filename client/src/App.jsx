import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Projects from "./pages/Projects";
import CreateProject from "./pages/CreateProject";
import Navbar from "./components/Navbar";
import MyRequests from "./pages/MyRequests";
import MyProjects from "./pages/MyProjects";
import EditProject from "./pages/EditProject";
import ProjectDetails from "./pages/ProjectDetails";
import Bookmarks from "./pages/Bookmarks";
function App() {
    return (
        <>
            <Navbar />

            <Routes>

                <Route path="/" element={<ProtectedRoute>
                    <Dashboard />
                </ProtectedRoute>} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/profile" element={<ProtectedRoute>
                    <Profile />
                </ProtectedRoute>} />

                <Route path="/projects" element={<ProtectedRoute>
                    <Projects />
                </ProtectedRoute>} />
                <Route
                    path="/bookmarks"
                    element={<Bookmarks />}
                />

                <Route path="/create-project" element={<ProtectedRoute>
                    <CreateProject />
                </ProtectedRoute>} />
                <Route path="/my-requests" element={<MyRequests />} />
                <Route path="/my-projects" element={<MyProjects />} />
                <Route
                    path="/edit-project/:id"
                    element={<EditProject />}
                />
                <Route
                    path="/project/:id"
                    element={<ProjectDetails />}
                />
            </Routes>
        </>


    );
}

export default App;