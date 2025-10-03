// resources/js/components/Layout.jsx
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Layout({ children }) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        { name: 'Dashboard', href: '/', icon: '📊', current: location.pathname === '/' },
        { name: 'Projects', href: '/projects', icon: '📁', current: location.pathname === '/projects' },
        { name: 'Tasks', href: '/tasks', icon: '✅', current: location.pathname === '/tasks' },
        { name: 'Team', href: '/team', icon: '👥', current: location.pathname === '/team' },
        { name: 'Competitor Data', href: '/scraped-data', icon: '🔍', current: location.pathname === '/scraped-data' },
    ];

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    function classNames(...classes) {
        return classes.filter(Boolean).join(' ');
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 flex z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                >
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-75"></div>
                </div>
            )}

            {/* Sidebar for mobile */}
            <div className={classNames(
                sidebarOpen ? 'translate-x-0' : '-translate-x-full',
                "fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 transition transform md:hidden"
            )}>
                <div className="flex items-center justify-between h-16 px-4 bg-gray-900">
                    <span className="text-white text-xl font-bold">ProjectSaaS</span>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="text-gray-400 hover:text-white"
                    >
                        ✕
                    </button>
                </div>
                <nav className="mt-5 px-2 space-y-1">
                    {navigation.map((item) => (
                        <Link
                            key={item.name}
                            to={item.href}
                            className={classNames(
                                item.current
                                    ? 'bg-gray-900 text-white'
                                    : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                                'group flex items-center px-2 py-2 text-base font-medium rounded-md'
                            )}
                        >
                            <span className="mr-3 text-lg">{item.icon}</span>
                            {item.name}
                        </Link>
                    ))}
                </nav>
            </div>

            {/* Static sidebar for desktop */}
            <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
                <div className="flex flex-col flex-grow bg-gray-800 overflow-y-auto">
                    <div className="flex items-center flex-shrink-0 px-4 h-16 bg-gray-900">
                        <span className="text-white text-xl font-bold">ProjectSaaS</span>
                    </div>
                    <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
                        <nav className="mt-5 flex-1 px-2 space-y-1">
                            {navigation.map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className={classNames(
                                        item.current
                                            ? 'bg-gray-900 text-white'
                                            : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                                        'group flex items-center px-2 py-2 text-sm font-medium rounded-md'
                                    )}
                                >
                                    <span className="mr-3 text-lg">{item.icon}</span>
                                    {item.name}
                                </Link>
                            ))}
                        </nav>
                    </div>
                    <div className="flex-shrink-0 flex border-t border-gray-700 p-4">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                                    {user?.name?.charAt(0) || 'U'}
                                </div>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-white">{user?.name}</p>
                                <p className="text-xs font-medium text-gray-300">{user?.role}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="md:pl-64 flex flex-col flex-1">
                {/* Top navbar */}
                <div className="flex-shrink-0 relative h-16 bg-white shadow-sm border-b border-gray-200">
                    <div className="flex justify-between h-16 px-4">
                        <div className="flex items-center">
                            <button
                                type="button"
                                className="md:hidden px-4 text-gray-500 focus:outline-none"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <span className="text-lg">☰</span>
                            </button>
                            <div className="ml-4">
                                <h1 className="text-xl font-semibold text-gray-800">
                                    {navigation.find(item => item.current)?.name || 'Dashboard'}
                                </h1>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-700">
                                {user?.company?.name}
                            </span>
                            <div className="relative">
                                <button
                                    onClick={handleLogout}
                                    className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm font-medium text-gray-700 transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Page content */}
                <main className="flex-1">
                    <div className="py-6">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}