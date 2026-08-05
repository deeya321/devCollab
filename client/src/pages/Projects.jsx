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
        project.title.toLowerCase().includes(text) ||
        project.description.toLowerCase().includes(text) ||
        techStack.includes(text)
    );

});

    if (loading) {

        return (
            <div className="flex justify-center mt-20 text-xl">
                Loading...
            </div>
        );

    }

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <h1 className="text-4xl font-bold mb-8">
                Projects
            </h1>

            <input
                type="text"
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border rounded-lg p-3 mb-6"
            />

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                {
                    filteredProjects.length === 0 ? (

                        <div className="col-span-full text-center text-gray-500 text-xl">

                            No Projects Found

                        </div>

                    ) : (

                        filteredProjects.map((project) => (

                            <ProjectCard
                                key={project._id}
                                project={project}
                            />

                        ))

                    )
                }

            </div>

        </div>

    );

};

export default Projects;