import { useEffect, useState } from "react";
import api from "../services/api";

const MyRequests = () => {

    const [requests, setRequests] = useState([]);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {

        try {

            const res = await api.get("/collaboration/my-requests");

            setRequests(res.data.requests);

        } catch (error) {

            console.log(error);

        }

    };
    const handleAccept = async (id) => {

        try {

            const res = await api.put(`/collaboration/accept/${id}`);

            alert(res.data.message);

            fetchRequests();

        } catch (error) {

            alert(error.response?.data?.message || "Something went wrong");

        }

    };

    const handleReject = async (id) => {

        try {

            const res = await api.put(`/collaboration/reject/${id}`);

            alert(res.data.message);

            fetchRequests();

        } catch (error) {

            alert(error.response?.data?.message || "Something went wrong");

        }

    };

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <h1 className="text-3xl font-bold mb-6">
                Collaboration Requests
            </h1>

            {
                requests.map((request) => (

                    <div
                        key={request._id}
                        className="bg-white shadow rounded-lg p-5 mb-4"
                    >

                        <h2 className="text-xl font-semibold">

                            {request.sender.fullName}

                        </h2>

                        <p className="text-gray-600 mt-2">

                            wants to collaborate on

                            <strong>

                                {" "}

                                {request.project.title}

                            </strong>

                        </p>

                        <div className="flex gap-3 mt-4">

                            <button
                                onClick={() => handleAccept(request._id)}
                                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
                            >
                                Accept
                            </button>

                            <button
                                onClick={() => handleReject(request._id)}
                                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
                            >
                                Reject
                            </button>

                        </div>

                    </div>

                ))
            }

        </div>

    );

};

export default MyRequests;