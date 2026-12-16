
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const NotificationBell = () => {
    const { socket } = useAuth();
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    const fetchNotifications = async () => {
        try {
            setLoading(true);

            const res = await api.get("/notifications");

            setNotifications(res.data.notifications || []);
        } catch (error) {
            toast.error("Failed to load notifications");
        } finally {
            setLoading(false);
        }
    };

    // Fetch saved notifications
    useEffect(() => {
        fetchNotifications();
    }, []);

    // Listen for live notifications
    useEffect(() => {
        if (!socket) return;

        const handleNotification = (notification) => {
            setNotifications((prev) => [
                notification,
                ...prev.filter(
                    (item) => item._id !== notification._id
                ),
            ]);

            toast.success("You have a new notification!");
        };

        socket.on("notification", handleNotification);

        return () => {
            socket.off("notification", handleNotification);
        };
    }, [socket]);

    // Mark one notification as read
    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);

            setNotifications((prev) =>
                prev.map((notification) =>
                    notification._id === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );
        } catch (error) {
            toast.error("Failed to update notification");
        }
    };

    // Mark all as read
    const markAllAsRead = async () => {
        try {
            await api.put("/notifications/read-all");

            setNotifications((prev) =>
                prev.map((notification) => ({
                    ...notification,
                    isRead: true,
                }))
            );
        } catch (error) {
            toast.error("Failed to update notifications");
        }
    };

    const handleNotificationClick = async (notification) => {
        if (!notification.isRead) {
            await markAsRead(notification._id);
        }

        setIsOpen(false);

        if (notification.link) {
            navigate(notification.link);
        }
    };

    return (
        <div className="relative">

            {/* Bell button */}
            <button
                onClick={() => setIsOpen((prev) => !prev)}
                className="relative p-2 rounded-full hover:bg-gray-700 transition"
            >
                <Bell size={22} />

                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center px-1">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Notification dropdown */}
            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white text-gray-800 rounded-xl shadow-xl border z-50 overflow-hidden">

                    <div className="flex justify-between items-center p-4 border-b">
                        <h3 className="font-semibold text-lg">
                            Notifications
                        </h3>

                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="text-sm text-cyan-600 hover:underline"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <div className="max-h-96 overflow-y-auto">

                        {loading ? (
                            <p className="p-5 text-center text-gray-500">
                                Loading...
                            </p>
                        ) : notifications.length === 0 ? (
                            <p className="p-5 text-center text-gray-500">
                                No notifications yet.
                            </p>
                        ) : (
                            notifications.map((notification) => (
                                <button
                                    key={notification._id}
                                    onClick={() =>
                                        handleNotificationClick(notification)
                                    }
                                    className={`w-full text-left p-4 border-b hover:bg-gray-50 transition ${
                                        !notification.isRead
                                            ? "bg-cyan-50"
                                            : ""
                                    }`}
                                >
                                    <p className="text-sm">
                                        {notification.message}
                                    </p>

                                    <p className="text-xs text-gray-400 mt-2">
                                        {new Date(
                                            notification.createdAt
                                        ).toLocaleString()}
                                    </p>

                                    {!notification.isRead && (
                                        <span className="text-xs text-cyan-600 font-medium">
                                            New
                                        </span>
                                    )}
                                </button>
                            ))
                        )}

                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
