import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

const ProjectDetails = () => {

    const { id } = useParams();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProject();
    }, [id]);

    const fetchProject = async () => {

        try {

            const res = await api.get(`/projects/${id}`);

            setProject(res.data.project);

        } catch (error) {

            console.log(error);

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (
            <div className="min-h-screen bg-gray-100 flex justify-center items-center text-xl">
                Loading...
            </div>
        );

    }

    if (!project) {

        return (
            <div className="min-h-screen bg-gray-100 flex justify-center items-center text-xl">
                Project not found
            </div>
        );

    }

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8">

                <Link
                    to="/projects"
                    className="text-blue-500 hover:underline"
                >
                    ← Back to Projects
                </Link>

                <h1 className="text-4xl font-bold text-gray-800 mt-6">
                    {project.title}
                </h1>

                <div className="mt-4 text-gray-600">
                    Created by{" "}
                    <span className="font-semibold">
                        {project.owner?.fullName}
                    </span>
                </div>

                <p className="text-gray-700 text-lg leading-relaxed mt-8">
                    {project.description}
                </p>

                <div className="mt-8">

                    <h2 className="text-2xl font-semibold mb-4">
                        Tech Stack
                    </h2>

                    <div className="flex flex-wrap gap-3">

                        {
                            Array.isArray(project.techStack)
                                ? project.techStack.map((tech, index) => (

                                    <span
                                        key={index}
                                        className="bg-cyan-100 text-cyan-700 px-4 py-2 rounded-full"
                                    >
                                        {tech}
                                    </span>

                                ))
                                : project.techStack
                                    ?.split(",")
                                    .map((tech, index) => (

                                        <span
                                            key={index}
                                            className="bg-cyan-100 text-cyan-700 px-4 py-2 rounded-full"
                                        >
                                            {tech.trim()}
                                        </span>

                                    ))
                        }

                    </div>

                </div>

                <div className="grid grid-cols-2 gap-6 mt-10">

                    <div className="bg-gray-100 rounded-xl p-5 text-center">

                        <div className="text-2xl">
                            ❤️
                        </div>

                        <div className="text-xl font-bold mt-2">
                            {project.likes?.length || 0}
                        </div>

                        <p className="text-gray-500">
                            Likes
                        </p>

                    </div>

                    <div className="bg-gray-100 rounded-xl p-5 text-center">

                        <div className="text-2xl">
                            🤝
                        </div>

                        <div className="text-xl font-bold mt-2">
                            {project.collaborators?.length || 0}
                        </div>

                        <p className="text-gray-500">
                            Collaborators
                        </p>

                    </div>

                </div>

                <div className="flex flex-wrap gap-4 mt-10">

                    {
                        project.githubLink && (

                            <a
                                href={project.githubLink}
                                target="_blank"
                                rel="noreferrer"
                                className="bg-gray-900 text-white px-6 py-3 rounded-lg"
                            >
                                View on GitHub
                            </a>

                        )
                    }

                    {
                        project.liveLink && (

                            <a
                                href={project.liveLink}
                                target="_blank"
                                rel="noreferrer"
                                className="bg-cyan-500 text-white px-6 py-3 rounded-lg"
                            >
                                Live Demo
                            </a>

                        )
                    }

                </div>

            </div>

        </div>

    );

};

export default ProjectDetails;