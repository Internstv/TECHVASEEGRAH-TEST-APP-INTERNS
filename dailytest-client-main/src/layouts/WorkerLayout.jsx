import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { LogOut, User } from 'lucide-react';
import Button from '../components/common/Button';

function WorkerLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/worker/login');
    };

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Worker Header/Navbar */}
            <header className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <User className="h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold">Daily Test Platform</h1>
                                <p className="text-emerald-100 text-sm">Welcome, {user?.name || 'Worker'}!</p>
                            </div>
                        </div>
                        <nav>
                            <Button
                                onClick={handleLogout}
                                variant="tertiary"
                                size="lg"
                                className="bg-white/20 hover:bg-white/30 text-white flex items-center gap-2 transition duration-200"
                            >
                                <LogOut className="h-4 w-4" />
                                Logout
                            </Button>
                        </nav>
                    </div>
                </div>
            </header>
    
            {/* Main Content Area where nested routes will render */}
            <main className="flex-1 p-4 md:p-8 overflow-auto">
                <div className="container mx-auto">
                    <Outlet /> {/* This is where the child routes (like WorkerDashboard or WorkerTestPage) will be rendered */}
                </div>
            </main>
            
            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 py-4">
                <div className="container mx-auto px-4 text-center text-gray-600 text-sm">
                    © {new Date().getFullYear()} Daily Test Platform. All rights reserved.
                </div>
            </footer>
        </div>
    );
}

export default WorkerLayout;