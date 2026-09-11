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

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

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

        } finally {

            setLoading(false);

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

            setSaving(true);

            const res = await api.put("/users/update", formData);

            alert(res.data.message);

        } catch (error) {

            console.log(error);

            alert(
                error.response?.data?.message ||
                "Something went wrong"
            );

        } finally {

            setSaving(false);

        }

    };

    if (loading) {

        return (
            <div className="min-h-screen bg-gray-100 flex justify-center items-center">
                <p className="text-xl text-gray-600">
                    Loading profile...
                </p>
            </div>
        );

    }

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-3xl mx-auto">

                <div className="mb-8">

                    <h1 className="text-4xl font-bold text-gray-800">
                        My Profile
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Tell other developers about yourself
                    </p>

                </div>

                <div className="bg-white rounded-2xl shadow-lg p-8">

                    <form
                        className="space-y-6"
                        onSubmit={handleSubmit}
                    >

                        <div>

                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="fullName"
                                placeholder="Your full name"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />

                        </div>

                        <div>

                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Bio
                            </label>

                            <textarea
                                name="bio"
                                placeholder="Tell us a little about yourself..."
                                rows="4"
                                value={formData.bio}
                                onChange={handleChange}
                                className="w-full border border-gray-300 p-3 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />

                        </div>

                        <div>

                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Skills
                            </label>

                            <input
                                type="text"
                                name="skills"
                                placeholder="React, Node.js, MongoDB, C++"
                                value={formData.skills}
                                onChange={handleChange}
                                className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />

                            <p className="text-sm text-gray-400 mt-1">
                                Separate skills with commas
                            </p>

                        </div>

                        <div className="border-t pt-6">

                            <h2 className="text-xl font-bold text-gray-800 mb-4">
                                Social Links
                            </h2>

                            <div className="space-y-4">

                                <input
                                    type="text"
                                    name="github"
                                    placeholder="GitHub profile URL"
                                    value={formData.github}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                />

                                <input
                                    type="text"
                                    name="linkedin"
                                    placeholder="LinkedIn profile URL"
                                    value={formData.linkedin}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                />

                                <input
                                    type="text"
                                    name="portfolio"
                                    placeholder="Portfolio URL"
                                    value={formData.portfolio}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                />

                            </div>

                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition"
                        >
                            {saving ? "Saving..." : "Update Profile"}
                        </button>

                    </form>

                </div>

            </div>

        </div>

    );

};

export default Profile;