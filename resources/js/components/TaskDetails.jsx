// resources/js/components/TaskDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from './Layout';
import { useAuth } from '../contexts/AuthContext';

export default function TaskDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [task, setTask] = useState(null);
    const [teamMembers, setTeamMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAssignForm, setShowAssignForm] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState([]);

    useEffect(() => {
        fetchTaskDetails();
        fetchTeamMembers();
    }, [id]);

    const fetchTaskDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/tasks/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setTask(data);
                setSelectedUsers(data.assigned_users?.map(u => u.id) || []);
            }
        } catch (error) {
            console.error('Error fetching task details:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTeamMembers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/team-members', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                // Filter out inactive members
                const activeMembers = data.filter(member => member.is_active);
                setTeamMembers(activeMembers);
            }
        } catch (error) {
            console.error('Error fetching team members:', error);
        }
    };


    const assignUsers = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/tasks/${id}/assign-users`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    user_ids: selectedUsers
                }),
            });

            if (response.ok) {
                setShowAssignForm(false);
                fetchTaskDetails(); // Refresh task data
            }
        } catch (error) {
            console.error('Error assigning users:', error);
        }
    };

    const updateTaskStatus = async (status) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`/api/tasks/${id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status }),
            });
            fetchTaskDetails(); // Refresh task data
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'in_progress': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const canAssignTasks = user?.role === 'owner' || user?.role === 'manager';

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </Layout>
        );
    }

    if (!task) {
        return (
            <Layout>
                <div className="text-center py-12">
                    <h2 className="text-xl font-semibold text-gray-900">Task not found</h2>
                    <Link to="/tasks" className="text-indigo-600 hover:text-indigo-900">
                        Back to Tasks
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
                                to="/tasks" 
                                className="text-indigo-600 hover:text-indigo-900"
                            >
                                ← Tasks
                            </Link>
                            <span className="text-gray-400">/</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
                        <p className="text-gray-600">in {task.project?.name}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        {canAssignTasks && (
                            <button
                                onClick={() => setShowAssignForm(true)}
                                className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-md text-sm font-medium text-white"
                            >
                                Assign Users
                            </button>
                        )}
                        <select
                            value={task.status}
                            onChange={(e) => updateTaskStatus(e.target.value)}
                            className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Task Details */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Task Details</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Description</label>
                                    <p className="mt-1 text-sm text-gray-900">{task.description || 'No description provided.'}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Status</label>
                                        <span className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                                            {task.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Due Date</label>
                                        <p className="mt-1 text-sm text-gray-900">
                                            {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date'}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Created By</label>
                                        <p className="mt-1 text-sm text-gray-900">{task.creator?.name}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Created At</label>
                                        <p className="mt-1 text-sm text-gray-900">
                                            {new Date(task.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Assigned Users */}
                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Assigned To</h3>
                            <div className="space-y-3">
                                {task.assigned_users && task.assigned_users.length > 0 ? (
                                    task.assigned_users.map((user) => (
                                        <div key={user.id} className="flex items-center">
                                            <div className="flex-shrink-0 h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                                                <p className="text-xs text-gray-500">{user.role}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500">No users assigned</p>
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                <Link
                                    to={`/projects/${task.project_id}`}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
                                >
                                    View Project
                                </Link>
                                
                            </div>
                        </div>
                    </div>
                </div>

                {/* Assign Users Form */}
                {showAssignForm && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                        <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Users to Task</h3>
                            <form onSubmit={assignUsers}>
                                <div className="space-y-3 max-h-60 overflow-y-auto">
                                    {teamMembers.map((member) => (
                                        <div key={member.id} className="flex items-center">
                                            <input
                                                type="checkbox"
                                                id={`user-${member.id}`}
                                                checked={selectedUsers.includes(member.id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedUsers([...selectedUsers, member.id]);
                                                    } else {
                                                        setSelectedUsers(selectedUsers.filter(id => id !== member.id));
                                                    }
                                                }}
                                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                            />
                                            <label htmlFor={`user-${member.id}`} className="ml-2 text-sm text-gray-900">
                                                {member.name} ({member.role})
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowAssignForm(false)}
                                        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Assign
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}