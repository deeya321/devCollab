import api from "../services/api";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

const ProjectCard = ({ project }) => {

    const { user } = useAuth();

    const [likes, setLikes] = useState(project.likes.length);

    const [liked, setLiked] = useState(
        project.likes.includes(user?._id)
    );

    const [bookmarks, setBookmarks] = useState(project.bookmarks.length);

    const [bookmarked, setBookmarked] = useState(
        project.bookmarks.some(
            (id) => id.toString() === user?._id
        )
    );

    const handleLike = async () => {

        try {

            const res = await api.put(`/projects/like/${project._id}`);

            setLikes(res.data.likesCount);

            setLiked(!liked);

        } catch (error) {

            console.log(error);

        }

    };

    const handleBookmark = async () => {

        try {

            const res = await api.put(`/projects/bookmark/${project._id}`);

            setBookmarks(res.data.bookmarksCount);

            setBookmarked(res.data.bookmarked);

        } catch (error) {

            console.log(error);

        }

    };

    const handleCollaborate = async () => {

        try {

            const res = await api.post("/collaboration/send", {
                projectId: project._id,
            });

            alert(res.data.message);

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Something went wrong"
            );

        }

    };

    return (

        <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition duration-300">

            <h2 className="text-2xl font-bold text-gray-800">
                {project.title}
            </h2>

            <p className="text-gray-600 mt-3 line-clamp-3">
                {project.description}
            </p>

            <div className="mt-5">

                <span className="bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-sm font-semibold">

                    {
                        Array.isArray(project.techStack)
                            ? project.techStack.join(", ")
                            : project.techStack
                    }

                </span>

            </div>

            <div className="flex justify-between mt-6 text-gray-600">

                <span>
                    👤 {project.owner?.fullName}
                </span>

                <span>
                    🤝 {project.collaborators.length}
                </span>

            </div>

            <div className="flex justify-between mt-6">

                <button
                    className="hover:scale-110 transition"
                    onClick={handleLike}
                >
                    {liked ? "❤️" : "🤍"} {likes}
                </button>

                <button
                    className="hover:scale-110 transition"
                    onClick={handleBookmark}
                >
                    {bookmarked ? "🔖" : "📑"} {bookmarks}
                </button>

            </div>

            <div className="flex flex-wrap gap-3 mt-6">

                <Link
                    to={`/project/${project._id}`}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                    View Details
                </Link>

                {
                    project.githubLink && (

                        <a
                            href={project.githubLink}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-gray-900 text-white px-4 py-2 rounded-lg"
                        >
                            GitHub
                        </a>

                    )
                }

                {
                    project.liveLink && (

                        <a
                            href={project.liveLink}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-cyan-500 text-white px-4 py-2 rounded-lg"
                        >
                            Live Demo
                        </a>

                    )
                }

            </div>

            {
                project.owner?._id !== user?._id && (

                    <button
                        onClick={handleCollaborate}
                        className="w-full mt-4 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg"
                    >
                        Request Collaboration
                    </button>

                )
            }

        </div>

    );

};

export default ProjectCard;