import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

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
    const [priority, setPriority] = useState("Medium");
    const [dueDate, setDueDate] = useState("");

    const [commentText, setCommentText] = useState("");
    const [activities, setActivities] = useState([]);
    const [pageError, setPageError] = useState("");
    const [tasksLoading, setTasksLoading] = useState(true);
    const [commentsLoading, setCommentsLoading] = useState(true);
    const [activitiesLoading, setActivitiesLoading] = useState(true);
    const [draggedTaskId, setDraggedTaskId] = useState(null);

    const [priorityFilter, setPriorityFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [sortByDeadline, setSortByDeadline] = useState(false);
    const filteredTasks = tasks
        .filter((task) => {
            const matchesPriority =
                priorityFilter === "All" ||
                (task.priority || "Medium") === priorityFilter;

            const matchesStatus =
                statusFilter === "All" ||
                task.status === statusFilter;

            return matchesPriority && matchesStatus;
        })
        .sort((a, b) => {
            if (!sortByDeadline) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;

            return new Date(a.dueDate) - new Date(b.dueDate);
        });
    useEffect(() => {
        fetchProject();
        fetchTasks();
        fetchComments();
        fetchActivities();
    }, [id]);

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const pendingTasks = tasks.filter(
        (task) => task.status === "Todo"
    ).length;

    const completionPercentage = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    const memberTaskDistribution = tasks.reduce((acc, task) => {
        const memberName = task.assignedTo?.fullName || "Unassigned";

        acc[memberName] = (acc[memberName] || 0) + 1;

        return acc;
    }, {});

    const fetchActivities = async () => {
        try {
            const res = await api.get(`/projects/${id}/activities`);
            setActivities(res.data.activities || []);
        } catch (error) {
            console.error("Error fetching activities:", error);
            toast.error(
                error.response?.data?.message || "Failed to load activities"
            );
        } finally {
            setActivitiesLoading(false);
        }
    };


    const fetchProject = async () => {
        try {
            setPageError("");

            const res = await api.get(`/projects/${id}`);
            setProject(res.data.project);
        } catch (error) {
            console.error("Error fetching project:", error);

            setPageError(
                error.response?.data?.message ||
                "Unable to load project. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await api.get(`/projects/${id}/tasks`);
            setTasks(res.data.tasks || []);
        } catch (error) {
            console.error("Error fetching tasks:", error);
            toast.error(
                error.response?.data?.message || "Failed to load tasks"
            );
        } finally {
            setTasksLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const res = await api.get(`/projects/${id}/comments`);
            setComments(res.data.comments || []);
        } catch (error) {
            console.error("Error fetching comments:", error);
            toast.error(
                error.response?.data?.message || "Failed to load comments"
            );
        } finally {
            setCommentsLoading(false);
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
                priority,
                dueDate: dueDate || null,
            });

            setTasks([res.data.task, ...tasks]);

            setTitle("");
            setDescription("");
            setAssignedTo("");
            setPriority("Medium");
            setDueDate("");

            toast.success("Task created successfully!");
        } catch (error) {
            toast.error(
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

            setTasks((prevTasks) =>
                prevTasks.map((task) =>
                    task._id === taskId ? res.data.task : task
                )
            );
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update task");
        }
    };
    const handleDragStart = (taskId) => {
        setDraggedTaskId(taskId);
    };

    const handleDrop = async (status) => {
        if (!draggedTaskId) return;

        const task = tasks.find(
            (task) => task._id === draggedTaskId
        );

        if (!task || task.status === status) {
            setDraggedTaskId(null);
            return;
        }

        await handleStatusChange(draggedTaskId, status);
        setDraggedTaskId(null);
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
            toast.error(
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
            toast.success("Comment added successfully!");

        } catch (error) {
            toast.error(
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
            toast.success("Comment deleted successfully!");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to delete comment"
            );
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-3 text-gray-500">Loading project...</p>
                </div>
            </div>
        );
    }

    if (pageError) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-3">
                <p className="text-red-500">{pageError}</p>
                <button
                    onClick={() => {
                        setLoading(true);
                        fetchProject();
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="min-h-screen flex items-center justify-center text-gray-500">
                Project not found.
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


                {/* PROJECT INFORMATION */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">

                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">

                        <div className="flex-1">
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-4">
                                PROJECT OVERVIEW
                            </span>

                            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                                {project.title}
                            </h1>

                            <p className="text-slate-600 mt-3 leading-relaxed">
                                {project.description}
                            </p>
                        </div>

                        <span className="inline-flex w-fit items-center px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 text-sm font-semibold">
                            {project.status}
                        </span>

                    </div>

                    {/* TECH STACK */}
                    <div className="mt-7">
                        <p className="text-sm font-semibold text-slate-700 mb-3">
                            Technologies
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {Array.isArray(project.techStack)
                                ? project.techStack.map((tech, index) => (
                                    <span
                                        key={index}
                                        className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-medium"
                                    >
                                        {tech}
                                    </span>
                                ))
                                : (
                                    <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-medium">
                                        {project.techStack}
                                    </span>
                                )
                            }
                        </div>
                    </div>

                    {/* PROJECT STATS */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">

                        <div className="bg-slate-50 rounded-xl p-4">
                            <p className="text-xs text-slate-500 font-medium">Owner</p>
                            <p className="font-semibold text-slate-800 mt-1 truncate">
                                {project.owner?.fullName || "Unknown"}
                            </p>
                        </div>

                        <div className="bg-slate-50 rounded-xl p-4">
                            <p className="text-xs text-slate-500 font-medium">Collaborators</p>
                            <p className="text-xl font-bold text-slate-900 mt-1">
                                {project.collaborators?.length || 0}
                            </p>
                        </div>

                        <div className="bg-slate-50 rounded-xl p-4">
                            <p className="text-xs text-slate-500 font-medium">Likes</p>
                            <p className="text-xl font-bold text-slate-900 mt-1">
                                {project.likes?.length || 0}
                            </p>
                        </div>

                        <div className="bg-slate-50 rounded-xl p-4">
                            <p className="text-xs text-slate-500 font-medium">Bookmarks</p>
                            <p className="text-xl font-bold text-slate-900 mt-1">
                                {project.bookmarks?.length || 0}
                            </p>
                        </div>

                    </div>

                </div>



                {/* TASKS */}


                {/* TASKS */}
                {isMember && (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mt-6">

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">
                                    Project Tasks
                                </h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    Manage and track your project work.
                                </p>
                            </div>

                            <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-semibold w-fit">
                                {tasks.length} Tasks
                            </span>
                        </div>

                        {/* CREATE TASK FORM */}
                        <form
                            onSubmit={handleCreateTask}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 mb-7"
                        >
                            <h3 className="text-lg font-semibold text-slate-800 mb-4">
                                Create a new task
                            </h3>

                            <div className="space-y-4">

                                <input
                                    type="text"
                                    placeholder="Enter task title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full bg-white border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />

                                <textarea
                                    placeholder="Describe the task..."
                                    rows="3"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-white border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition resize-none"
                                />

                                <select
                                    value={assignedTo}
                                    onChange={(e) => setAssignedTo(e.target.value)}
                                    className="w-full bg-white border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Assign to collaborator</option>

                                    {project.collaborators?.map((collaborator) => (
                                        <option
                                            key={collaborator._id}
                                            value={collaborator._id}
                                        >
                                            {collaborator.fullName}
                                        </option>
                                    ))}
                                </select>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Priority
                                        </label>
                                        <select
                                            value={priority}
                                            onChange={(e) => setPriority(e.target.value)}
                                            className="w-full bg-white border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Due Date
                                        </label>
                                        <input
                                            type="date"
                                            value={dueDate}
                                            onChange={(e) => setDueDate(e.target.value)}
                                            className="w-full bg-white border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg transition shadow-sm"
                                >
                                    + Create Task
                                </button>

                            </div>
                        </form>
                        {/* PROJECT ANALYTICS */}

                        {/* PROJECT ANALYTICS */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">

                            <h3 className="text-lg font-bold text-slate-900 mb-5">
                                Project Analytics
                            </h3>

                            {/* TASK SUMMARY */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { label: "Total Tasks", count: tasks.length },
                                    { label: "Completed", count: completedTasks },
                                    { label: "In Progress", count: inProgressTasks },
                                    { label: "Pending", count: pendingTasks },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="bg-slate-50 rounded-lg p-4"
                                    >
                                        <p className="text-sm text-slate-500">
                                            {item.label}
                                        </p>
                                        <p className="text-2xl font-bold text-slate-900 mt-1">
                                            {item.count}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* COMPLETION PROGRESS */}
                            <div className="mt-6">
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium text-slate-700">
                                        Overall Completion
                                    </span>
                                    <span className="text-sm font-bold text-indigo-600">
                                        {completionPercentage}%
                                    </span>
                                </div>

                                <div className="w-full bg-slate-200 rounded-full h-3">
                                    <div
                                        className="bg-indigo-600 h-3 rounded-full transition-all duration-300"
                                        style={{ width: `${completionPercentage}%` }}
                                    />
                                </div>
                            </div>

                            {/* MEMBER TASK DISTRIBUTION */}
                            <div className="mt-7">
                                <h4 className="text-sm font-semibold text-slate-800 mb-4">
                                    Member-wise Task Distribution
                                </h4>

                                {Object.keys(memberTaskDistribution).length === 0 ? (
                                    <p className="text-sm text-slate-500">
                                        No tasks available yet.
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {Object.entries(memberTaskDistribution).map(
                                            ([name, count]) => (
                                                <div key={name}>
                                                    <div className="flex justify-between text-sm mb-1">
                                                        <span className="text-slate-700 font-medium">
                                                            {name}
                                                        </span>

                                                        <span className="text-slate-500">
                                                            {count} {count === 1 ? "task" : "tasks"}
                                                        </span>
                                                    </div>

                                                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                                                        <div
                                                            className="bg-indigo-500 h-2.5 rounded-full transition-all duration-300"
                                                            style={{
                                                                width: `${tasks.length
                                                                        ? (count / tasks.length) * 100
                                                                        : 0
                                                                    }%`
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>

                        </div>


                        {/* TASK LIST */}
                        <div className="grid grid-cols-3 gap-3 mb-5">
                            {[
                                { label: "Total Tasks", count: tasks.length },
                                { label: "In Progress", count: tasks.filter(t => t.status === "In Progress").length },
                                { label: "Completed", count: tasks.filter(t => t.status === "Completed").length }
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="bg-white border border-slate-200 rounded-xl p-4"
                                >
                                    <p className="text-sm text-slate-500">{item.label}</p>
                                    <p className="text-2xl font-bold text-slate-900 mt-1">
                                        {item.count}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-3 mb-5">
                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                            >
                                <option value="All">All Priorities</option>
                                <option value="High">High Priority</option>
                                <option value="Medium">Medium Priority</option>
                                <option value="Low">Low Priority</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Todo">Todo</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                            <button
                                type="button"
                                onClick={() => setSortByDeadline(!sortByDeadline)}
                                className={`text-sm font-medium px-3 py-2 rounded-lg border ${sortByDeadline
                                    ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                    : "bg-white text-slate-600 border-slate-300"
                                    }`}
                            >
                                {sortByDeadline ? "Deadline: Earliest First" : "Sort by Due Date"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setPriorityFilter("All");
                                    setStatusFilter("All");
                                    setSortByDeadline(false);
                                }}
                                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium px-2"
                            >
                                Clear filters
                            </button>
                        </div>
                        {/* KANBAN BOARD */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                            {["Todo", "In Progress", "Completed"].map((status) => {

                                const columnTasks = filteredTasks.filter(
                                    (task) => task.status === status
                                );

                                const styles = {
                                    "Todo": {
                                        header: "bg-slate-100 text-slate-700",
                                        dot: "bg-slate-500"
                                    },
                                    "In Progress": {
                                        header: "bg-blue-100 text-blue-700",
                                        dot: "bg-blue-500"
                                    },
                                    "Completed": {
                                        header: "bg-green-100 text-green-700",
                                        dot: "bg-green-500"
                                    }
                                };

                                return (
                                    <div
                                        key={status}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => handleDrop(status)}
                                        className={`rounded-xl p-4 min-h-[300px] border transition-all duration-200 ${draggedTaskId
                                            ? "border-indigo-300 bg-indigo-50/50"
                                            : "border-slate-200 bg-slate-50"
                                            }`}
                                    >

                                        {/* COLUMN HEADER */}
                                        <div className={`flex items-center justify-between px-3 py-2 rounded-lg mb-4 ${styles[status].header}`}>
                                            <div className="flex items-center gap-2">
                                                <span className={`w-2.5 h-2.5 rounded-full ${styles[status].dot}`}></span>
                                                <h3 className="font-semibold">{status}</h3>
                                            </div>

                                            <span className="text-sm font-semibold">
                                                {columnTasks.length}
                                            </span>
                                        </div>

                                        {/* TASK CARDS */}
                                        <div className="space-y-3">

                                            {tasksLoading ? (
                                                <p className="text-sm text-slate-500 text-center py-6">
                                                    Loading tasks...
                                                </p>
                                            ) : columnTasks.length === 0 ? (
                                                <p className="text-sm text-slate-400 text-center py-8 border border-dashed border-slate-300 rounded-lg">
                                                    No tasks here
                                                </p>
                                            ) : (
                                                columnTasks.map((task) => (
                                                    <div
                                                        key={task._id}
                                                        draggable
                                                        onDragStart={() => handleDragStart(task._id)}
                                                        onDragEnd={() => setDraggedTaskId(null)}
                                                        className={`bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition cursor-grab active:cursor-grabbing ${draggedTaskId === task._id ? "opacity-40" : ""
                                                            }`}
                                                    >

                                                        <h4 className="font-semibold text-slate-800">
                                                            {task.title}
                                                        </h4>
                                                        <div className="flex flex-wrap items-center gap-2 mt-2">
                                                            {/* Priority Badge */}
                                                            <span
                                                                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${task.priority === "High"
                                                                    ? "bg-red-100 text-red-700"
                                                                    : task.priority === "Low"
                                                                        ? "bg-slate-100 text-slate-700"
                                                                        : "bg-amber-100 text-amber-700"
                                                                    }`}
                                                            >
                                                                {task.priority || "Medium"} Priority
                                                            </span>

                                                            {/* Due Date */}
                                                            {task.dueDate && (
                                                                <span
                                                                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${task.status !== "Completed" &&
                                                                        new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0))
                                                                        ? "bg-red-100 text-red-700"
                                                                        : "bg-blue-50 text-blue-700"
                                                                        }`}
                                                                >
                                                                    {task.status !== "Completed" &&
                                                                        new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0))
                                                                        ? "Overdue · "
                                                                        : "Due · "}
                                                                    {new Date(task.dueDate).toLocaleDateString()}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {task.description && (
                                                            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                                                                {task.description}
                                                            </p>
                                                        )}

                                                        <div className="mt-4 pt-3 border-t border-slate-100">
                                                            <p className="text-xs text-slate-500">
                                                                Assigned to
                                                            </p>

                                                            <p className="text-sm font-medium text-slate-700 mt-1">
                                                                {task.assignedTo?.fullName || "Unassigned"}
                                                            </p>
                                                        </div>
                                                        <select
                                                            value={task.status}
                                                            onChange={(e) =>
                                                                handleStatusChange(task._id, e.target.value)
                                                            }
                                                            className="mt-3 w-full border border-slate-200 rounded-lg p-2 text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                                                        >
                                                            <option value="Todo">Todo</option>
                                                            <option value="In Progress">In Progress</option>
                                                            <option value="Completed">Completed</option>
                                                        </select>
                                                        {isOwner && (
                                                            <button
                                                                onClick={() => handleDeleteTask(task._id)}
                                                                className="mt-3 text-xs font-medium text-red-500 hover:text-red-700"
                                                            >
                                                                Delete task
                                                            </button>
                                                        )}

                                                    </div>
                                                ))
                                            )}

                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                    </div>
                )}



                {/* COMMENTS */}


                {/* COMMENTS */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mt-6">

                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900">
                            Discussion
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Share updates and discuss this project with collaborators.
                        </p>
                    </div>

                    {/* ADD COMMENT */}
                    <form
                        onSubmit={handleAddComment}
                        className="flex flex-col sm:flex-row gap-3 mb-8"
                    >
                        <input
                            type="text"
                            placeholder="Write something..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />

                        <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg transition"
                        >
                            Post Comment
                        </button>
                    </form>

                    {/* COMMENTS LIST */}
                    <div className="space-y-4">

                        {commentsLoading ? (
                            <p className="text-slate-500 text-center py-6">
                                Loading comments...
                            </p>
                        ) : comments.length === 0 ? (
                            <div className="text-center py-8 bg-slate-50 rounded-xl">
                                <p className="font-semibold text-slate-700">
                                    No comments yet
                                </p>
                                <p className="text-sm text-slate-500 mt-1">
                                    Be the first to start the conversation!
                                </p>
                            </div>
                        ) : (
                            comments.map((comment) => (
                                <div
                                    key={comment._id}
                                    className="flex justify-between gap-4 p-4 bg-slate-50 border border-slate-100 rounded-xl"
                                >
                                    <div className="flex gap-3 min-w-0">

                                        <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                                            {(comment.user?.fullName ||
                                                comment.user?.username ||
                                                "U").charAt(0).toUpperCase()}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-800">
                                                {comment.user?.fullName ||
                                                    comment.user?.username ||
                                                    "User"}
                                            </p>

                                            <p className="text-sm text-slate-600 mt-1 break-words">
                                                {comment.text}
                                            </p>
                                        </div>

                                    </div>

                                    {comment.user?._id === user?._id && (
                                        <button
                                            onClick={() => handleDeleteComment(comment._id)}
                                            className="text-sm text-red-500 hover:text-red-700 font-medium shrink-0"
                                        >
                                            Delete
                                        </button>
                                    )}

                                </div>
                            ))
                        )}

                    </div>
                </div>


                {/* ACTIVITY */}


                {/* ACTIVITY */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mt-6">

                    <div className="mb-7">
                        <h2 className="text-2xl font-bold text-slate-900">
                            Project Activity
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Keep track of what's happening in this project.
                        </p>
                    </div>

                    {activitiesLoading ? (
                        <p className="text-slate-500 text-center py-8">
                            Loading activity...
                        </p>
                    ) : activities.length === 0 ? (
                        <div className="text-center py-8 bg-slate-50 rounded-xl">
                            <p className="font-semibold text-slate-700">
                                No activity yet
                            </p>
                            <p className="text-sm text-slate-500 mt-1">
                                Project updates will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="relative ml-2 border-l-2 border-indigo-100 pl-6 space-y-7">

                            {activities.map((activity) => (
                                <div
                                    key={activity._id}
                                    className="relative"
                                >
                                    {/* TIMELINE DOT */}
                                    <div className="absolute -left-[33px] top-1 w-4 h-4 rounded-full bg-indigo-500 border-4 border-white shadow-sm" />

                                    <div>
                                        <p className="font-semibold text-slate-800">
                                            {activity.user?.fullName ||
                                                activity.user?.username ||
                                                "User"}
                                        </p>

                                        <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                                            {activity.description}
                                        </p>

                                        <p className="text-xs text-slate-400 mt-2">
                                            {new Date(activity.createdAt).toLocaleString()}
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