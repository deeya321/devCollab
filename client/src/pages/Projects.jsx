import { useEffect, useState } from "react";
import api from "../services/api";
import ProjectCard from "../components/ProjectCard";

const Projects = () => {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {

        try {

            const res = await api.get("/projects");

            setProjects(res.data.projects);

        } catch (error) {

            console.log(error);

        } finally {

            setLoading(false);

        }

    };

    const filteredProjects = projects.filter((project) => {

        const text = search.toLowerCase();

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
            <div className="min-h-screen bg-gray-100 flex justify-center items-center">
                <p className="text-xl text-gray-600">
                    Loading projects...
                </p>
            </div>
        );

    }

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-7xl mx-auto">

                <div className="mb-8">

                    <h1 className="text-4xl font-bold text-gray-800">
                        Explore Projects
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Discover projects and find developers to collaborate with.
                    </p>

                </div>

                <div className="bg-white rounded-2xl shadow-md p-5 mb-8">

                    <input
                        type="text"
                        placeholder="Search by project title, description or technology..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />

                    <p className="text-sm text-gray-500 mt-3">
                        Showing {filteredProjects.length} of {projects.length} projects
                    </p>

                </div>

                {
                    filteredProjects.length === 0 ? (

                        <div className="bg-white rounded-2xl shadow-md p-12 text-center">

                            <div className="text-5xl mb-4">
                                🔍
                            </div>

                            <h2 className="text-2xl font-semibold text-gray-700">
                                No Projects Found
                            </h2>

                            <p className="text-gray-500 mt-2">
                                Try searching with a different keyword.
                            </p>

                        </div>

                    ) : (

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                            {
                                filteredProjects.map((project) => (

                                    <ProjectCard
                                        key={project._id}
                                        project={project}
                                    />

                                ))
                            }

                        </div>

                    )
                }

            </div>

        </div>

    );

};

export default Projects;