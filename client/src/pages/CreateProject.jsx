import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const CreateProject = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        techStack: "",
        githubLink: "",
        liveLink: "",
    });

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

    };

    const handleSubmit = async (e) => {

    e.preventDefault();

    try {

        await api.post("/projects/create", formData);

        alert("Project Created Successfully!");

        navigate("/projects");

    } catch (error) {

        console.log(error);

        alert(error.response?.data?.message || "Something went wrong");

    }

};

    return (

        <div className="min-h-screen bg-gray-100 flex justify-center p-10">

            <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-2xl">

                <h1 className="text-3xl font-bold mb-6">
                    Create Project
                </h1>

                <form  onSubmit={handleSubmit} className="space-y-5">

                    <input
                        type="text"
                        name="title"
                        placeholder="Project Title"
                        className="w-full border p-3 rounded-lg"
                        value={formData.title}
                        onChange={handleChange}
                    />

                    <textarea
                        name="description"
                        placeholder="Description"
                        rows="4"
                        className="w-full border p-3 rounded-lg"
                        value={formData.description}
                        onChange={handleChange}
                    />

                    <input
                        type="text"
                        name="techStack"
                        placeholder="Tech Stack"
                        className="w-full border p-3 rounded-lg"
                        value={formData.techStack}
                        onChange={handleChange}
                    />

                    <input
                        type="text"
                        name="githubLink"
                        placeholder="GitHub Link"
                        className="w-full border p-3 rounded-lg"
                        value={formData.githubLink}
                        onChange={handleChange}
                    />

                    <input
                        type="text"
                        name="liveLink"
                        placeholder="Live Link"
                        className="w-full border p-3 rounded-lg"
                        value={formData.liveLink}
                        onChange={handleChange}
                    />

                    <button type="submit"
                        className="bg-cyan-500 text-white px-6 py-3 rounded-lg hover:bg-cyan-600"
                    >
                        Create Project
                    </button>

                </form>

            </div>

        </div>

    );

};

export default CreateProject;