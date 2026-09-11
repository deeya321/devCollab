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

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {

        try {

            const res = await api.get("/users/dashboard");

            setStats(res.data.stats);

        } catch (error) {

            console.log(error);

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (
            <div className="min-h-screen bg-gray-100 flex justify-center items-center">
                <div className="text-xl text-gray-600">
                    Loading dashboard...
                </div>
            </div>
        );

    }

    const cards = [
        {
            title: "Projects",
            value: stats.totalProjects,
            icon: "📁",
            description: "Projects you've created",
        },
        {
            title: "Collaborations",
            value: stats.collaborations,
            icon: "🤝",
            description: "Projects you're collaborating on",
        },
        {
            title: "Likes Received",
            value: stats.likesReceived,
            icon: "❤️",
            description: "Likes on your projects",
        },
        {
            title: "Bookmarks",
            value: stats.bookmarksReceived,
            icon: "🔖",
            description: "Bookmarks on your projects",
        },
    ];

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-7xl mx-auto">

                <div className="mb-10">

                    <h1 className="text-4xl font-bold text-gray-800">
                        Dashboard
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Track your projects and collaborations
                    </p>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                    {cards.map((card) => (

                        <div
                            key={card.title}
                            className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition duration-300"
                        >

                            <div className="flex justify-between items-start">

                                <div>

                                    <p className="text-gray-500 font-medium">
                                        {card.title}
                                    </p>

                                    <p className="text-4xl font-bold text-gray-800 mt-3">
                                        {card.value}
                                    </p>

                                </div>

                                <div className="text-3xl">
                                    {card.icon}
                                </div>

                            </div>

                            <p className="text-sm text-gray-400 mt-4">
                                {card.description}
                            </p>

                        </div>

                    ))}

                </div>

                <div className="bg-white rounded-2xl shadow-md p-8 mt-8">

                    <h2 className="text-2xl font-bold text-gray-800">
                        Welcome to DevCollab 🚀
                    </h2>

                    <p className="text-gray-600 mt-3 leading-relaxed">
                        Discover projects, connect with developers,
                        and collaborate on exciting ideas.
                    </p>

                </div>

            </div>

        </div>

    );

};

export default Dashboard;