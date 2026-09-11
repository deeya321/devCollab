import { useEffect, useState } from "react";
import api from "../services/api";
import ProjectCard from "../components/ProjectCard";

const Bookmarks = () => {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookmarks();
    }, []);

    const fetchBookmarks = async () => {

        try {

            const res = await api.get("/projects/bookmarks");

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

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <h1 className="text-4xl font-bold mb-8">
                Bookmarked Projects
            </h1>

            {
                projects.length === 0 ? (

                    <div className="text-center text-gray-500 text-xl">
                        No bookmarked projects yet.
                    </div>

                ) : (

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {
                            projects.map((project) => (

                                <ProjectCard
                                    key={project._id}
                                    project={project}
                                />

                            ))
                        }

                    </div>

                )
            }

        </div>

    );

};

export default Bookmarks;