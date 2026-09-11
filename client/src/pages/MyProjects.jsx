import { useEffect, useState } from "react";
import api from "../services/api";
import ProjectCard from "../components/ProjectCard";

const MyProjects = () => {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyProjects();
    }, []);

    const fetchMyProjects = async () => {

        try {

            const res = await api.get("/projects/my-projects");

            setProjects(res.data.projects);

        } catch (error) {

            console.log(error);

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (
            <div className="flex justify-center mt-20 text-xl">
                Loading...
            </div>
        );

    }
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmDelete) return;

        try {

            await api.delete(`/projects/delete/${id}`);

            setProjects(
                projects.filter((project) => project._id !== id)
            );

            alert("Project deleted successfully");

        } catch (error) {

            console.log(error);

            alert(
                error.response?.data?.message ||
                "Failed to delete project"
            );

        }

    };
    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <h1 className="text-4xl font-bold mb-8">
                My Projects
            </h1>

            {
                projects.length === 0 ? (

                    <div className="text-center text-gray-500 text-xl">
                        You haven't created any projects yet.
                    </div>

                ) : (

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {
                            projects.map((project) => (

                                <div
                                    key={project._id}
                                    className="bg-white shadow-lg rounded-xl p-6"
                                >

                                    <ProjectCard project={project} />
                                    <button
    onClick={() => {
        window.location.href = `/edit-project/${project._id}`;
    }}
    className="w-full mt-4 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg"
>
    Edit Project
</button>
                                    <button
                                        onClick={() => handleDelete(project._id)}
                                        className="w-full mt-4 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
                                    >
                                        Delete Project
                                    </button>

                                </div>

                            ))
                        }

                    </div>

                )
            }

        </div>

    );

};

export default MyProjects;