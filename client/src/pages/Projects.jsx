


import { useEffect, useState } from "react";
import api from "../services/api";
import ProjectCard from "../components/ProjectCard";

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const fetchProjects = async () => {
        try {
            setError("");

            const res = await api.get("/projects");
            setProjects(res.data.projects || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load projects. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const filteredProjects = projects.filter((project) => {
        const text = search.toLowerCase().trim();

        const techStack = Array.isArray(project.techStack)
            ? project.techStack.join(" ").toLowerCase()
            : (project.techStack || "").toLowerCase();

        return (
            (project.title || "").toLowerCase().includes(text) ||
            (project.description || "").toLowerCase().includes(text) ||
            techStack.includes(text)
        );
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 p-6 md:p-10">
                <div className="max-w-7xl mx-auto animate-pulse">
                    <div className="h-9 w-64 bg-gray-200 rounded mb-3" />
                    <div className="h-4 w-96 max-w-full bg-gray-200 rounded mb-10" />

                    <div className="h-20 bg-white rounded-2xl mb-8" />

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-64 bg-white rounded-2xl"
                            />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <p className="text-sm font-semibold text-indigo-600 mb-2">
                        DEVCOLLAB COMMUNITY
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                        Explore Projects
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Discover exciting projects and connect with developers.
                    </p>
                </div>

                {/* Search */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-8">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search projects, descriptions or technologies..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-4 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                        />

                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                aria-label="Clear search"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <div className="flex justify-between items-center mt-4 text-sm">
                        <p className="text-slate-500">
                            Showing <span className="font-semibold text-slate-800">{filteredProjects.length}</span> of {projects.length} projects
                        </p>

                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="text-indigo-600 font-medium hover:underline"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-8">
                        <p className="text-red-700">{error}</p>

                        <button
                            onClick={() => {
                                setLoading(true);
                                fetchProjects();
                            }}
                            className="mt-3 text-sm text-red-700 font-semibold underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Empty states */}
                {!error && filteredProjects.length === 0 && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
                        <div className="text-5xl mb-4">
                            {projects.length === 0 ? "📂" : "🔍"}
                        </div>

                        <h2 className="text-2xl font-semibold text-slate-800">
                            {projects.length === 0
                                ? "No Projects Yet"
                                : "No Projects Found"}
                        </h2>

                        <p className="text-slate-500 mt-2">
                            {projects.length === 0
                                ? "Be the first to share a project with the community."
                                : "Try a different keyword or clear your search."}
                        </p>

                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="mt-5 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
                            >
                                Clear Search
                            </button>
                        )}
                    </div>
                )}

                {/* Project grid */}
                {filteredProjects.length > 0 && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProjects.map((project) => (
                            <ProjectCard
                                key={project._id}
                                project={project}
                            />
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};

export default Projects;
