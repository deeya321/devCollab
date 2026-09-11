import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

const EditProject = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        techStack: "",
        github: "",
        demo: "",
    });

    const fetchProject = async () => {

        try {

            const res = await api.get(`/projects/${id}`);
            const project = res.data.project;

            setFormData({
                title: project.title || "",
                description: project.description || "",
                techStack: Array.isArray(project.techStack)
                    ? project.techStack.join(", ")
                    : project.techStack || "",
                github: project.github || "",
                demo: project.demo || "",
            });

        } catch (error) {

            console.log(error);
            alert("Failed to load project");

        }

    };

    useEffect(() => {
        fetchProject();
    }, [id]);

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            await api.put(`/projects/update/${id}`, formData);

            alert("Project updated successfully");

            navigate("/my-projects");

        } catch (error) {

            console.log(error);

            alert(
                error.response?.data?.message ||
                "Failed to update project"
            );

        }

    };

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-xl p-8">

                <h1 className="text-3xl font-bold mb-6">
                    Edit Project
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4"
                >

                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Project Title"
                        className="border p-3 rounded-lg"
                        required
                    />

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Project Description"
                        className="border p-3 rounded-lg min-h-32"
                        required
                    />

                    <input
                        type="text"
                        name="techStack"
                        value={formData.techStack}
                        onChange={handleChange}
                        placeholder="Tech Stack"
                        className="border p-3 rounded-lg"
                    />

                    <input
                        type="text"
                        name="github"
                        value={formData.github}
                        onChange={handleChange}
                        placeholder="GitHub Link"
                        className="border p-3 rounded-lg"
                    />

                    <input
                        type="text"
                        name="demo"
                        value={formData.demo}
                        onChange={handleChange}
                        placeholder="Demo Link"
                        className="border p-3 rounded-lg"
                    />

                    <button
                        type="submit"
                        className="bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg"
                    >
                        Update Project
                    </button>

                </form>

            </div>

        </div>

    );

};

export default EditProject;