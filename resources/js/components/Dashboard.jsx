// resources/js/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from './Layout';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalProjects: 0,
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0
    });
    const [recentTasks, setRecentTasks] = useState([]);
    const [recentProjects, setRecentProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            
            const [projectsRes, tasksRes] = await Promise.all([
                fetch('/api/projects', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json',
                    },
                }),
                fetch('/api/tasks', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json',
                    },
                })
            ]);

            if (projectsRes.ok && tasksRes.ok) {
                const projects = await projectsRes.json();
                const tasks = await tasksRes.json();

                const completedTasks = tasks.filter(task => task.status === 'completed');
                const pendingTasks = tasks.filter(task => task.status !== 'completed');

                setStats({
                    totalProjects: projects.length,
                    totalTasks: tasks.length,
                    completedTasks: completedTasks.length,
                    pendingTasks: pendingTasks.length
                });

                setRecentTasks(tasks.slice(0, 5));
                setRecentProjects(projects.slice(0, 3));
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'in_progress': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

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
                {/* Welcome Section */}
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-indigo-100 rounded-md p-3">
                                <span className="text-2xl">👋</span>
                            </div>
                            <div className="ml-4">
                                <h2 className="text-lg font-medium text-gray-900">
                                    Welcome back, {user?.name}!
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Here's what's happening with your projects today.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-blue-100 rounded-md p-2">
                                    <span className="text-lg">📁</span>
                                </div>
                                <div className="ml-4">
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Total Projects
                                    </dt>
                                    <dd className="text-2xl font-semibold text-gray-900">
                                        {stats.totalProjects}
                                    </dd>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-green-100 rounded-md p-2">
                                    <span className="text-lg">✅</span>
                                </div>
                                <div className="ml-4">
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Total Tasks
                                    </dt>
                                    <dd className="text-2xl font-semibold text-gray-900">
                                        {stats.totalTasks}
                                    </dd>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-purple-100 rounded-md p-2">
                                    <span className="text-lg">🎯</span>
                                </div>
                                <div className="ml-4">
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Completed
                                    </dt>
                                    <dd className="text-2xl font-semibold text-gray-900">
                                        {stats.completedTasks}
                                    </dd>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0 bg-yellow-100 rounded-md p-2">
                                    <span className="text-lg">⏳</span>
                                </div>
                                <div className="ml-4">
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Pending
                                    </dt>
                                    <dd className="text-2xl font-semibold text-gray-900">
                                        {stats.pendingTasks}
                                    </dd>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Tasks */}
                    <div className="bg-white shadow rounded-lg">
                        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                Recent Tasks
                            </h3>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {recentTasks.length === 0 ? (
                                <div className="px-4 py-8 text-center">
                                    <p className="text-gray-500">No tasks found.</p>
                                    <Link 
                                        to="/tasks" 
                                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                    >
                                        Create your first task
                                    </Link>
                                </div>
                            ) : (
                                recentTasks.map((task) => (
                                    <div key={task.id} className="px-4 py-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h4 className="text-sm font-medium text-gray-900">
                                                    {task.title}
                                                </h4>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    {task.project?.name || 'No project'}
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                                                    {task.status.replace('_', ' ')}
                                                </span>
                                                <Link
                                                    to="/tasks"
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

                    {/* Recent Projects */}
                    <div className="bg-white shadow rounded-lg">
                        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                Recent Projects
                            </h3>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {recentProjects.length === 0 ? (
                                <div className="px-4 py-8 text-center">
                                    <p className="text-gray-500">No projects found.</p>
                                    <Link 
                                        to="/projects" 
                                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                    >
                                        Create your first project
                                    </Link>
                                </div>
                            ) : (
                                recentProjects.map((project) => (
                                    <div key={project.id} className="px-4 py-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h4 className="text-sm font-medium text-gray-900">
                                                    {project.name}
                                                </h4>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    {project.description || 'No description'}
                                                </p>
                                                <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                                                    <span>Tasks: {project.tasks?.length || 0}</span>
                                                    <span>Created by: {project.creator?.name}</span>
                                                </div>
                                            </div>
                                            <Link
                                                to="/projects"
                                                className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                            >
                                                View
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white shadow rounded-lg">
                    <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">
                            Quick Actions
                        </h3>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Link
                                to="/projects"
                                className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors"
                            >
                                <span className="text-2xl mb-2">📁</span>
                                <span className="text-sm font-medium text-gray-700">New Project</span>
                            </Link>
                            <Link
                                to="/tasks"
                                className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
                            >
                                <span className="text-2xl mb-2">✅</span>
                                <span className="text-sm font-medium text-gray-700">Create Task</span>
                            </Link>
                            
                            <Link
                                to="/scraped-data"
                                className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
                            >
                                <span className="text-2xl mb-2">🔍</span>
                                <span className="text-sm font-medium text-gray-700">Scrape Data</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}