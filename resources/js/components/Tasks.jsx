// resources/js/components/Tasks.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from './Layout';
import { useAuth } from '../contexts/AuthContext';

export default function Tasks() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showAssignForm, setShowAssignForm] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [selectedUsers, setSelectedUsers] = useState([]);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        project_id: '',
        due_date: '',
        status: 'pending'
    });

    useEffect(() => {
        fetchTasks();
        fetchProjects();
        fetchTeamMembers();
    }, []);

    const fetchTasks = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/tasks', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setTasks(data);
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/projects', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setProjects(data);
            }
        } catch (error) {
            console.error('Error fetching projects:', error);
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
                // Filter active members only
                const activeMembers = data.filter(member => member.is_active);
                setTeamMembers(activeMembers);
            }
        } catch (error) {
            console.error('Error fetching team members:', error);
        }
    };

    const createTask = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                setFormData({
                    title: '',
                    description: '',
                    project_id: '',
                    due_date: '',
                    status: 'pending'
                });
                setShowCreateForm(false);
                fetchTasks(); // Refresh tasks list
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Failed to create task');
            }
        } catch (error) {
            console.error('Error creating task:', error);
            alert('Failed to create task');
        }
    };

    const updateTaskStatus = async (taskId, status) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/tasks/${taskId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status }),
            });

            if (response.ok) {
                fetchTasks(); // Refresh tasks list
            }
        } catch (error) {
            console.error('Error updating task status:', error);
        }
    };

    const assignUsersToTask = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/tasks/${selectedTask.id}/assign-users`, {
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
                setSelectedTask(null);
                setSelectedUsers([]);
                fetchTasks(); // Refresh tasks list
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Failed to assign users');
            }
        } catch (error) {
            console.error('Error assigning users:', error);
            alert('Failed to assign users');
        }
    };

    const openAssignForm = (task) => {
        setSelectedTask(task);
        setSelectedUsers(task.assigned_users?.map(u => u.id) || []);
        setShowAssignForm(true);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'in_progress': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800';
            case 'medium': return 'bg-orange-100 text-orange-800';
            case 'low': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredTasks = filter === 'All' ? tasks : tasks.filter(task => task.status === filter);

    const canManageTasks = user?.role === 'owner' || user?.role === 'manager';

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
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
                        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
                        <p className="text-gray-600">Manage your team's tasks and assignments</p>
                    </div>
                    {canManageTasks && (
                        <button
                            onClick={() => setShowCreateForm(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-md text-sm font-medium text-white"
                        >
                            + New Task
                        </button>
                    )}
                </div>

                {/* Stats Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-500">Total Tasks</div>
                        <div className="text-2xl font-bold text-gray-900">{tasks.length}</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-500">Completed</div>
                        <div className="text-2xl font-bold text-green-600">
                            {tasks.filter(t => t.status === 'completed').length}
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-500">In Progress</div>
                        <div className="text-2xl font-bold text-blue-600">
                            {tasks.filter(t => t.status === 'in_progress').length}
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-500">Pending</div>
                        <div className="text-2xl font-bold text-yellow-600">
                            {tasks.filter(t => t.status === 'pending').length}
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white shadow rounded-lg p-4">
                    <div className="flex flex-wrap gap-2">
                        {['All', 'pending', 'in_progress', 'completed'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-4 py-2 rounded-md text-sm font-medium ${
                                    filter === status
                                        ? 'bg-indigo-100 text-indigo-700'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {status === 'All' ? 'All Tasks' : status.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Create Task Form */}
                {showCreateForm && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                        <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Task</h3>
                            <form onSubmit={createTask}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Task Title *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Description
                                        </label>
                                        <textarea
                                            rows={3}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">
                                            Project *
                                        </label>
                                        <select
                                            required
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            value={formData.project_id}
                                            onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                                        >
                                            <option value="">Select a project</option>
                                            {projects.map(project => (
                                                <option key={project.id} value={project.id}>
                                                    {project.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">
                                            Due Date
                                        </label>
                                        <input
                                            type="date"
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            value={formData.due_date}
                                            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">
                                            Status
                                        </label>
                                        <select
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="in_progress">In Progress</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mt-6 flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateForm(false)}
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
                    </div>
                )}

                {/* Tasks List */}
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    {filteredTasks.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 text-6xl mb-4">📝</div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
                            <p className="text-gray-500 mb-4">
                                {filter === 'All' 
                                    ? "You don't have any tasks yet." 
                                    : `No ${filter.replace('_', ' ')} tasks found.`
                                }
                            </p>
                            {canManageTasks && (
                                <button
                                    onClick={() => setShowCreateForm(true)}
                                    className="text-indigo-600 hover:text-indigo-900 font-medium"
                                >
                                    Create your first task
                                </button>
                            )}
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-200">
                            {filteredTasks.map((task) => (
                                <li key={task.id} className="hover:bg-gray-50 transition-colors">
                                    <div className="px-4 py-4 sm:px-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center">
                                                    <h3 className="text-sm font-medium text-gray-900 truncate">
                                                        {task.title}
                                                    </h3>
                                                    {task.due_date && (
                                                        <span className="ml-2 text-xs text-gray-500">
                                                            Due: {new Date(task.due_date).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                                    {task.description || 'No description provided'}
                                                </p>
                                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                                    <span className="flex items-center">
                                                        <span className="w-2 h-2 bg-indigo-500 rounded-full mr-1"></span>
                                                        Project: {task.project?.name || 'No project'}
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                        Created by: {task.creator?.name}
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                        Created: {new Date(task.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                
                                                {/* Assigned Users */}
                                                {task.assigned_users && task.assigned_users.length > 0 && (
                                                    <div className="mt-2 flex items-center">
                                                        <span className="text-xs text-gray-500 mr-2">Assigned to:</span>
                                                        <div className="flex -space-x-2">
                                                            {task.assigned_users.slice(0, 3).map((user) => (
                                                                <div 
                                                                    key={user.id}
                                                                    className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                                                                    title={user.name}
                                                                >
                                                                    {user.name.charAt(0)}
                                                                </div>
                                                            ))}
                                                            {task.assigned_users.length > 3 && (
                                                                <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white">
                                                                    +{task.assigned_users.length - 3}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex items-center space-x-4">
                                                <select
                                                    value={task.status}
                                                    onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                                                    className="border border-gray-300 rounded-md shadow-sm py-1 px-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="completed">Completed</option>
                                                </select>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                                                    {task.status.replace('_', ' ')}
                                                </span>
                                                {canManageTasks && (
                                                    <button
                                                        onClick={() => openAssignForm(task)}
                                                        className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                                        title="Assign Users"
                                                    >
                                                        👥
                                                    </button>
                                                )}
                                                <Link
                                                    to={`/tasks/${task.id}`}
                                                    className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                                >
                                                    View
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Assign Users Form */}
                {showAssignForm && selectedTask && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                        <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                Assign Users to: {selectedTask.title}
                            </h3>
                            <form onSubmit={assignUsersToTask}>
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
                                            <label htmlFor={`user-${member.id}`} className="ml-3 flex items-center">
                                                <div className="flex-shrink-0 h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-medium mr-2">
                                                    {member.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{member.name}</p>
                                                    <p className="text-xs text-gray-500">{member.role}</p>
                                                </div>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowAssignForm(false);
                                            setSelectedTask(null);
                                            setSelectedUsers([]);
                                        }}
                                        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Assign Users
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