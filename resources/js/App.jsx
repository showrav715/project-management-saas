// resources/js/App.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Register from './components/Register';
import Projects from './components/Projects';
import Tasks from './components/Tasks';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ScrapedData from './components/ScrapedData';
import ProjectDetails from './components/ProjectDetails';
import TaskDetails from './components/TaskDetails';
import Team from './components/Team';

function AppContent() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
      <Router>
            <Routes>
                <Route 
                    path="/login" 
                    element={!user ? <Login /> : <Navigate to="/" replace />} 
                />
                <Route 
                    path="/register" 
                    element={!user ? <Register /> : <Navigate to="/" replace />} 
                />
                <Route 
                    path="/" 
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/projects" 
                    element={
                        <ProtectedRoute>
                            <Projects />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/projects/:id" 
                    element={
                        <ProtectedRoute>
                            <ProjectDetails />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/tasks" 
                    element={
                        <ProtectedRoute>
                            <Tasks />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/tasks/:id" 
                    element={
                        <ProtectedRoute>
                            <TaskDetails />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/team" 
                    element={
                        <ProtectedRoute>
                            <Team />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/scraped-data" 
                    element={
                        <ProtectedRoute>
                            <ScrapedData />
                        </ProtectedRoute>
                    } 
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);