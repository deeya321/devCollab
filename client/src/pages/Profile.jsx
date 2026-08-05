import { useEffect, useState } from "react";
import api from "../services/api";

const Profile = () => {
    
    const [formData, setFormData] = useState({
        fullName: "",
        bio: "",
        skills: "",
        github: "",
        linkedin: "",
        portfolio: "",
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {

        try {

            const res = await api.get("/users/me");

            setFormData({
                fullName: res.data.user.fullName || "",
                bio: res.data.user.bio || "",
              skills: res.data.user.skills?.join(", ") || "",
                github: res.data.user.github || "",
                linkedin: res.data.user.linkedin || "",
                portfolio: res.data.user.portfolio || "",
            });

        } catch (error) {

            console.log(error);

        }

    };

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

    };

    const handleSubmit = async (e) => {

    e.preventDefault();

    try {

        const res = await api.put("/users/update", formData);

        alert(res.data.message);

    } catch (error) {

        console.log(error);

        alert(error.response?.data?.message || "Something went wrong");

    }

};

    return (

        <div className="min-h-screen bg-gray-100 flex justify-center p-10">

            <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-2xl">

                <h1 className="text-3xl font-bold mb-6">
                    My Profile
                </h1>

                <form className="space-y-5" onSubmit={handleSubmit}>

                    <input
                        type="text"
                        name="fullName"
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                    />

                    <textarea
                        name="bio"
                        placeholder="Bio"
                        rows="4"
                        value={formData.bio}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                    />

                    <input
                        type="text"
                        name="skills"
                        placeholder="Skills"
                        value={formData.skills}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                    />

                    <input
                        type="text"
                        name="github"
                        placeholder="GitHub"
                        value={formData.github}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                    />

                    <input
                        type="text"
                        name="linkedin"
                        placeholder="LinkedIn"
                        value={formData.linkedin}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                    />

                    <input
                        type="text"
                        name="portfolio"
                        placeholder="Portfolio"
                        value={formData.portfolio}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                    />

                    <button
                        type="submit"
                        className="bg-cyan-500 text-white px-6 py-3 rounded-lg hover:bg-cyan-600"
                    >
                        Update Profile
                    </button>

                </form>

            </div>

        </div>

    );

};

export default Profile;