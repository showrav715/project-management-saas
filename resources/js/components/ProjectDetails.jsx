// resources/js/components/ProjectDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Layout from "./Layout";
import { useAuth } from "../contexts/AuthContext";

export default function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [taskFormData, setTaskFormData] = useState({
        title: "",
        description: "",
        due_date: "",
    });

    useEffect(() => {
        fetchProjectDetails();
    }, [id]);

    const fetchProjectDetails = async () => {
        try {
            const token = localStorage.getItem("token");
            const [projectRes, tasksRes] = await Promise.all([
                fetch(`/api/projects/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                }),
                fetch(`/api/projects/${id}/tasks`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                }),
            ]);

            if (projectRes.ok) {
                const projectData = await projectRes.json();
                setProject(projectData);
            }

            if (tasksRes.ok) {
                const tasksData = await tasksRes.json();
                setTasks(tasksData);
            }
        } catch (error) {
            console.error("Error fetching project details:", error);
        } finally {
            setLoading(false);
        }
    };

    const createTask = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            const response = await fetch("/api/tasks", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    ...taskFormData,
                    project_id: id,
                }),
            });

            if (response.ok) {
                setTaskFormData({ title: "", description: "", due_date: "" });
                setShowTaskForm(false);
                fetchProjectDetails(); // Refresh tasks
            }
        } catch (error) {
            console.error("Error creating task:", error);
        }
    };

    const updateTaskStatus = async (taskId, status) => {
        try {
            const token = localStorage.getItem("token");
            await fetch(`/api/tasks/${taskId}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status }),
            });
            fetchProjectDetails(); // Refresh tasks
        } catch (error) {
            console.error("Error updating task:", error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
                return "bg-green-100 text-green-800";
            case "in_progress":
                return "bg-blue-100 text-blue-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const canManageTasks = user?.role === "owner" || user?.role === "manager";

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </Layout>
        );
    }

    if (!project) {
        return (
            <Layout>
                <div className="text-center py-12">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Project not found
                    </h2>
                    <Link
                        to="/projects"
                        className="text-indigo-600 hover:text-indigo-900"
                    >
                        Back to Projects
                    </Link>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center space-x-2">
                            <Link
                                to="/projects"
                                className="text-indigo-600 hover:text-indigo-900"
                            >
                                ← Projects
                            </Link>
                            <span className="text-gray-400">/</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {project.name}
                        </h1>
                        <p className="text-gray-600">{project.description}</p>
                    </div>
                    {canManageTasks && (
                        <button
                            onClick={() => setShowTaskForm(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-md text-sm font-medium text-white"
                        >
                            + Add Task
                        </button>
                    )}
                </div>

                {/* Project Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-500">Total Tasks</div>
                        <div className="text-2xl font-bold text-gray-900">
                            {tasks.length}
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-500">Completed</div>
                        <div className="text-2xl font-bold text-green-600">
                            {
                                tasks.filter((t) => t.status === "completed")
                                    .length
                            }
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-500">In Progress</div>
                        <div className="text-2xl font-bold text-blue-600">
                            {
                                tasks.filter((t) => t.status === "in_progress")
                                    .length
                            }
                        </div>
                    </div>
                </div>

                {/* Create Task Form */}
                {showTaskForm && (
                    <div className="bg-white shadow rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">
                            Create New Task
                        </h3>
                        <form onSubmit={createTask}>
                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Task Title
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        value={taskFormData.title}
                                        onChange={(e) =>
                                            setTaskFormData({
                                                ...taskFormData,
                                                title: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Description
                                    </label>
                                    <textarea
                                        rows={3}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        value={taskFormData.description}
                                        onChange={(e) =>
                                            setTaskFormData({
                                                ...taskFormData,
                                                description: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        value={taskFormData.due_date}
                                        onChange={(e) =>
                                            setTaskFormData({
                                                ...taskFormData,
                                                due_date: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowTaskForm(false)}
                                    className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700"
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Tasks List */}
                <div className="bg-white shadow rounded-lg">
                    <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">
                            Project Tasks ({tasks.length})
                        </h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                        {tasks.length === 0 ? (
                            <div className="px-4 py-8 text-center">
                                <p className="text-gray-500">
                                    No tasks in this project yet.
                                </p>
                                {canManageTasks && (
                                    <button
                                        onClick={() => setShowTaskForm(true)}
                                        className="mt-2 text-indigo-600 hover:text-indigo-900"
                                    >
                                        Create the first task
                                    </button>
                                )}
                            </div>
                        ) : (
                            tasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="px-4 py-4 hover:bg-gray-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center">
                                                <h4 className="text-sm font-medium text-gray-900">
                                                    {task.title}
                                                </h4>
                                                {task.due_date && (
                                                    <span className="ml-2 text-xs text-gray-500">
                                                        Due:{" "}
                                                        {new Date(
                                                            task.due_date
                                                        ).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {task.description}
                                            </p>
                                            <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                                                <span>
                                                    Created by:{" "}
                                                    {task.creator?.name}
                                                </span>
                                                <span>
                                                    Assigned to:{" "}
                                                    {task.assigned_users
                                                        ?.map((u) => u.name)
                                                        .join(", ") || "No one"}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <select
                                                value={task.status}
                                                onChange={(e) =>
                                                    updateTaskStatus(
                                                        task.id,
                                                        e.target.value
                                                    )
                                                }
                                                className="border border-gray-300 rounded-md shadow-sm py-1 px-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            >
                                                <option value="pending">
                                                    Pending
                                                </option>
                                                <option value="in_progress">
                                                    In Progress
                                                </option>
                                                <option value="completed">
                                                    Completed
                                                </option>
                                            </select>
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                                    task.status
                                                )}`}
                                            >
                                                {task.status.replace("_", " ")}
                                            </span>
                                            <Link
                                                to={`/tasks/${task.id}`}
                                                className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                            >
                                                View
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
