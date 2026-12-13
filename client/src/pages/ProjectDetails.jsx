import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";


const ProjectDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [comments, setComments] = useState([]);

    const [loading, setLoading] = useState(true);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assignedTo, setAssignedTo] = useState("");

    const [commentText, setCommentText] = useState("");
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        fetchProject();
        fetchTasks();
        fetchComments();
        fetchActivities();
    }, [id]);

    const fetchActivities = async () => {
        try {
            const res = await api.get(`/projects/${id}/activities`);
            setActivities(res.data.activities);
        } catch (error) {
            console.log(error);
        }
    };
    

    const fetchProject = async () => {
        try {
            const res = await api.get(`/projects/${id}`);
            setProject(res.data.project);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await api.get(`/projects/${id}/tasks`);
            setTasks(res.data.tasks);
        } catch (error) {
            console.log(error);
        }
    };

    const fetchComments = async () => {
        try {
            const res = await api.get(`/projects/${id}/comments`);
            setComments(res.data.comments);
        } catch (error) {
            console.log(error);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            alert("Task title is required");
            return;
        }

        try {
            const res = await api.post(`/projects/${id}/tasks`, {
                title,
                description,
                assignedTo: assignedTo || null,
            });

            setTasks([res.data.task, ...tasks]);

            setTitle("");
            setDescription("");
            setAssignedTo("");

            alert("Task created successfully");
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Something went wrong"
            );
        }
    };

    const handleStatusChange = async (taskId, status) => {
        try {
            const res = await api.put(
                `/projects/tasks/${taskId}/status`,
                { status }
            );

            setTasks(
                tasks.map((task) =>
                    task._id === taskId
                        ? res.data.task
                        : task
                )
            );
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to update task"
            );
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm("Delete this task?")) {
            return;
        }

        try {
            await api.delete(`/projects/tasks/${taskId}`);

            setTasks(
                tasks.filter((task) => task._id !== taskId)
            );
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete task"
            );
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!commentText.trim()) {
            return;
        }

        try {
            const res = await api.post(
                `/projects/${id}/comments`,
                {
                    text: commentText,
                }
            );

            setComments([res.data.comment, ...comments]);
            setCommentText("");

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to add comment"
            );
        }
    };

    const handleDeleteComment = async (commentId) => {

        if (!window.confirm("Delete this comment?")) {
            return;
        }

        try {
            await api.delete(`/projects/comments/${commentId}`);

            setComments(
                comments.filter(
                    (comment) => comment._id !== commentId
                )
            );

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete comment"
            );
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center mt-20 text-xl">
                Loading...
            </div>
        );
    }

    if (!project) {
        return (
            <div className="flex justify-center mt-20 text-xl">
                Project not found
            </div>
        );
    }

    const isMember =
        project.owner?._id === user?._id ||
        project.collaborators?.some(
            (collaborator) =>
                collaborator._id === user?._id ||
                collaborator === user?._id
        );

    const isOwner =
        project.owner?._id === user?._id;

    return (
        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-5xl mx-auto">

                {/* PROJECT INFORMATION */}

                <div className="bg-white rounded-2xl shadow-md p-8">

                    <h1 className="text-4xl font-bold text-gray-800">
                        {project.title}
                    </h1>

                    <p className="text-gray-600 mt-4">
                        {project.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">

                        {Array.isArray(project.techStack)
                            ? project.techStack.map((tech, index) => (
                                <span
                                    key={index}
                                    className="bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-sm font-semibold"
                                >
                                    {tech}
                                </span>
                            ))
                            : (
                                <span className="bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-sm font-semibold">
                                    {project.techStack}
                                </span>
                            )
                        }

                    </div>

                    <div className="flex flex-wrap gap-6 mt-6 text-gray-600">

                        <span>
                            👤 {project.owner?.fullName}
                        </span>

                        <span>
                            🤝 {project.collaborators?.length || 0} collaborators
                        </span>

                        <span>
                            ❤️ {project.likes?.length || 0} likes
                        </span>

                        <span>
                            🔖 {project.bookmarks?.length || 0} bookmarks
                        </span>

                    </div>

                    <div className="mt-6">

                        <span className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 font-semibold">
                            {project.status}
                        </span>

                    </div>

                </div>


                {/* TASKS */}

                {isMember && (
                    <div className="bg-white rounded-2xl shadow-md p-8 mt-8">

                        <h2 className="text-3xl font-bold mb-6">
                            Project Tasks
                        </h2>

                        <form
                            onSubmit={handleCreateTask}
                            className="border rounded-xl p-5 mb-8"
                        >

                            <h3 className="text-xl font-semibold mb-4">
                                Create Task
                            </h3>

                            <div className="space-y-4">

                                <input
                                    type="text"
                                    placeholder="Task title"
                                    value={title}
                                    onChange={(e) =>
                                        setTitle(e.target.value)
                                    }
                                    className="w-full border p-3 rounded-lg"
                                />

                                <textarea
                                    placeholder="Task description"
                                    rows="3"
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    className="w-full border p-3 rounded-lg"
                                />

                                <select
                                    value={assignedTo}
                                    onChange={(e) =>
                                        setAssignedTo(e.target.value)
                                    }
                                    className="w-full border p-3 rounded-lg"
                                >

                                    <option value="">
                                        Assign to collaborator
                                    </option>

                                    {project.collaborators?.map(
                                        (collaborator) => (
                                            <option
                                                key={collaborator._id}
                                                value={collaborator._id}
                                            >
                                                {collaborator.fullName}
                                            </option>
                                        )
                                    )}

                                </select>

                                <button
                                    type="submit"
                                    className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-3 rounded-lg"
                                >
                                    Create Task
                                </button>

                            </div>

                        </form>

                        {tasks.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">
                                No tasks yet.
                            </p>
                        ) : (
                            <div className="space-y-4">

                                {tasks.map((task) => (

                                    <div
                                        key={task._id}
                                        className="border rounded-xl p-5"
                                    >

                                        <div className="flex justify-between items-start gap-4">

                                            <div>

                                                <h3 className="text-xl font-bold">
                                                    {task.title}
                                                </h3>

                                                {task.description && (
                                                    <p className="text-gray-600 mt-2">
                                                        {task.description}
                                                    </p>
                                                )}

                                                <p className="text-sm text-gray-500 mt-3">
                                                    Assigned to:{" "}
                                                    {task.assignedTo?.fullName ||
                                                        "Unassigned"}
                                                </p>

                                            </div>

                                            <select
                                                value={task.status}
                                                onChange={(e) =>
                                                    handleStatusChange(
                                                        task._id,
                                                        e.target.value
                                                    )
                                                }
                                                className="border rounded-lg p-2"
                                            >

                                                <option value="Todo">
                                                    Todo
                                                </option>

                                                <option value="In Progress">
                                                    In Progress
                                                </option>

                                                <option value="Completed">
                                                    Completed
                                                </option>

                                            </select>

                                        </div>

                                        {isOwner && (
                                            <button
                                                onClick={() =>
                                                    handleDeleteTask(task._id)
                                                }
                                                className="mt-4 text-red-500 hover:text-red-700"
                                            >
                                                Delete Task
                                            </button>
                                        )}

                                    </div>

                                ))}

                            </div>
                        )}

                    </div>
                )}


                {/* COMMENTS */}

                <div className="bg-white rounded-2xl shadow-md p-8 mt-8">

                    <h2 className="text-3xl font-bold mb-6">
                        Comments
                    </h2>

                    {/* Add Comment */}

                    <form
                        onSubmit={handleAddComment}
                        className="flex gap-3 mb-8"
                    >

                        <input
                            type="text"
                            placeholder="Write a comment..."
                            value={commentText}
                            onChange={(e) =>
                                setCommentText(e.target.value)
                            }
                            className="flex-1 border p-3 rounded-lg"
                        />

                        <button
                            type="submit"
                            className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-3 rounded-lg"
                        >
                            Comment
                        </button>

                    </form>


                    {/* Comments List */}

                    {comments.length === 0 ? (

                        <p className="text-gray-500 text-center py-6">
                            No comments yet.
                        </p>

                    ) : (

                        <div className="space-y-4">

                            {comments.map((comment) => (

                                <div
                                    key={comment._id}
                                    className="border rounded-xl p-4"
                                >

                                    <div className="flex justify-between">

                                        <div>

                                            <p className="font-semibold text-gray-800">
                                                {comment.user?.fullName ||
                                                    comment.user?.username ||
                                                    "User"}
                                            </p>

                                            <p className="text-gray-600 mt-2">
                                                {comment.text}
                                            </p>

                                        </div>

                                        {comment.user?._id === user?._id && (
                                            <button
                                                onClick={() =>
                                                    handleDeleteComment(
                                                        comment._id
                                                    )
                                                }
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                Delete
                                            </button>
                                        )}

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

                {/* ACTIVITY */}

<div className="bg-white rounded-2xl shadow-md p-8 mt-8">

    <h2 className="text-3xl font-bold mb-6">
        Activity
    </h2>

    {activities.length === 0 ? (

        <p className="text-gray-500 text-center py-6">
            No activity yet.
        </p>

    ) : (

        <div className="space-y-4">

            {activities.map((activity) => (

                <div
                    key={activity._id}
                    className="flex gap-4 border-b pb-4 last:border-b-0"
                >

                    <div className="text-2xl">
                        🔔
                    </div>

                    <div>

                        <p className="font-semibold text-gray-800">
                            {activity.user?.fullName ||
                                activity.user?.username ||
                                "User"}
                        </p>

                        <p className="text-gray-600">
                            {activity.description}
                        </p>

                        <p className="text-sm text-gray-400 mt-1">
                            {new Date(
                                activity.createdAt
                            ).toLocaleString()}
                        </p>

                    </div>

                </div>

            ))}

        </div>

    )}

</div>

            </div>

        </div>
    );
};

export default ProjectDetails;