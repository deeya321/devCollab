


import { useEffect, useState } from "react";
import api from "../services/api";

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalProjects: 0,
        collaborations: 0,
        likesReceived: 0,
        bookmarksReceived: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setError("");

            const res = await api.get("/users/dashboard");

            setStats({
                totalProjects: res.data.stats?.totalProjects ?? 0,
                collaborations: res.data.stats?.collaborations ?? 0,
                likesReceived: res.data.stats?.likesReceived ?? 0,
                bookmarksReceived: res.data.stats?.bookmarksReceived ?? 0,
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const cards = [
        {
            title: "My Projects",
            value: stats.totalProjects,
            icon: "📁",
            description: "Projects you've created",
            color: "bg-blue-100",
        },
        {
            title: "Collaborations",
            value: stats.collaborations,
            icon: "🤝",
            description: "Projects you're part of",
            color: "bg-purple-100",
        },
        {
            title: "Likes Received",
            value: stats.likesReceived,
            icon: "❤️",
            description: "Appreciation from developers",
            color: "bg-pink-100",
        },
        {
            title: "Bookmarks",
            value: stats.bookmarksReceived,
            icon: "🔖",
            description: "Times your projects were saved",
            color: "bg-amber-100",
        },
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 p-6 md:p-10">
                <div className="max-w-7xl mx-auto animate-pulse">
                    <div className="h-9 w-56 bg-gray-200 rounded mb-3" />
                    <div className="h-4 w-72 bg-gray-200 rounded mb-10" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="h-40 bg-white rounded-2xl shadow-sm"
                            />
                        ))}
                    </div>

                    <div className="h-44 bg-white rounded-2xl mt-8" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
                    <div>
                        <p className="text-sm font-semibold text-indigo-600 mb-2">
                            DEVCOLLAB WORKSPACE
                        </p>

                        <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                            Dashboard
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Track your projects and collaborations in one place.
                        </p>
                    </div>

                    <button
                        onClick={fetchDashboard}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition shadow-sm"
                    >
                        ↻ Refresh
                    </button>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-8">
                        <p className="text-red-700 font-medium">
                            {error}
                        </p>

                        <button
                            onClick={() => {
                                setLoading(true);
                                fetchDashboard();
                            }}
                            className="mt-3 text-sm font-semibold text-red-700 underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {cards.map((card) => (
                        <div
                            key={card.title}
                            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-lg hover:-translate-y-1 transition duration-300"
                        >
                            <div className="flex justify-between items-center">
                                <p className="text-slate-500 font-medium">
                                    {card.title}
                                </p>

                                <div className={`${card.color} w-12 h-12 rounded-xl flex items-center justify-center text-2xl`}>
                                    {card.icon}
                                </div>
                            </div>

                            <p className="text-4xl font-bold text-slate-800 mt-5">
                                {card.value}
                            </p>

                            <p className="text-sm text-slate-400 mt-2">
                                {card.description}
                            </p>

                            {card.value === 0 && (
                                <p className="text-xs text-indigo-600 mt-3">
                                    Nothing here yet. Get started!
                                </p>
                            )}
                        </div>
                    ))}
                </div>

                {/* Welcome Section */}
                <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-8 md:p-10 mt-8 text-white shadow-lg">
                    <div className="relative z-10 max-w-2xl">
                        <p className="text-indigo-200 font-medium text-sm">
                            YOUR SPACE. YOUR PROJECTS. YOUR TEAM.
                        </p>

                        <h2 className="text-2xl md:text-3xl font-bold mt-3">
                            Welcome to DevCollab 🚀
                        </h2>

                        <p className="text-indigo-100 mt-4 leading-relaxed">
                            Discover exciting projects, connect with developers,
                            share ideas, and turn your concepts into reality
                            through collaboration.
                        </p>
                    </div>

                    <div className="absolute -right-10 -bottom-24 w-64 h-64 rounded-full bg-white opacity-10" />
                    <div className="absolute right-24 -top-20 w-40 h-40 rounded-full bg-white opacity-10" />
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
