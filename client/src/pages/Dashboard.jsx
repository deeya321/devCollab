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
            <div className="flex justify-center items-center h-screen text-xl">
                Loading...
            </div>
        );
    }

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <h1 className="text-4xl font-bold mb-8">
                Dashboard
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-gray-500">Projects</h2>
                    <p className="text-4xl font-bold mt-3">
                        {stats.totalProjects}
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-gray-500">Collaborations</h2>
                    <p className="text-4xl font-bold mt-3">
                        {stats.collaborations}
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-gray-500">Likes Received</h2>
                    <p className="text-4xl font-bold mt-3">
                        {stats.likesReceived}
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-gray-500">Bookmarks</h2>
                    <p className="text-4xl font-bold mt-3">
                        {stats.bookmarksReceived}
                    </p>
                </div>

            </div>

        </div>

    );

};

export default Dashboard;