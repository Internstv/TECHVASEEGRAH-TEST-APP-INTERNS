import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { User, ChevronsRight, Search, Award, TrendingUp } from 'lucide-react';
import Loader from '../../components/common/Loader';

function EmployeeScoreboardList() {
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const fetchWorkers = async () => {
            try {
                setLoading(true);
                const res = await api.get('/workers');
                // Sort workers by name alphabetically
                const sortedWorkers = res.data.sort((a, b) => a.name.localeCompare(b.name));
                setWorkers(sortedWorkers);
            } catch (err) {
                setError('Failed to load employees. Please try again later.');
                console.error("Error fetching workers:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchWorkers();
    }, []);

    const filteredWorkers = useMemo(() => {
        return workers.filter(worker =>
            worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            worker.workerId.toLowerCase().includes(searchTerm.toLowerCase())
            // MODIFIED: Removed the department filter as it is no longer in the schema
        );
    }, [workers, searchTerm]);

    if (loading) {
        return <Loader />;
    }

    if (error) {
        return <p className="text-red-500 text-center mt-8">{error}</p>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
            {/* Animated background elements */}
            <div className={`absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-emerald-200/20 to-transparent rounded-full blur-3xl -translate-x-48 -translate-y-48 ${isMounted ? 'animate-float1' : ''}`}></div>
            <div className={`absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-green-200/20 to-transparent rounded-full blur-3xl translate-x-48 translate-y-48 ${isMounted ? 'animate-float2' : ''}`}></div>
            <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-emerald-300/10 to-teal-300/10 rounded-full blur-3xl ${isMounted ? 'animate-pulse' : ''}`}></div>

            <div className="relative z-10 p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header Section */}
                    <div className="mb-8 lg:mb-12">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl text-white shadow-lg">
                                <Award className="w-6 h-6" />
                            </div>
                            <div>
                                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent">
                                    Employee Scoreboard
                                </h1>
                                <p className="text-lg text-emerald-700 font-medium mt-2">
                                    Select an employee to view their detailed test history and scores.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Search Section */}
                    <div className="mb-8">
                        <div className="relative max-w-2xl">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-emerald-500" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search by name or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 text-lg border border-emerald-200 rounded-2xl shadow-lg focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                            />
                        </div>
                    </div>

                    {/* Stats Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                        <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-100 rounded-xl">
                                    <User className="h-6 w-6 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-emerald-600 font-medium">Total Employees</p>
                                    <p className="text-2xl font-bold text-gray-800">{workers.length}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-100 rounded-xl">
                                    <TrendingUp className="h-6 w-6 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-emerald-600 font-medium">Active Participants</p>
                                    <p className="text-2xl font-bold text-gray-800">{filteredWorkers.filter(w => w.isActive !== false).length}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-100 rounded-xl">
                                    <Search className="h-6 w-6 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-emerald-600 font-medium">Search Results</p>
                                    <p className="text-2xl font-bold text-gray-800">{filteredWorkers.length}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Employee List */}
                    <div className="bg-gradient-to-br from-white to-emerald-50/30 backdrop-blur-xl border border-white/30 rounded-3xl shadow-xl overflow-hidden">
                        {filteredWorkers.length > 0 ? (
                            <ul className="divide-y divide-emerald-100/50">
                                {filteredWorkers.map((worker, index) => (
                                    <li 
                                        key={worker._id} 
                                        className={`transition-all duration-300 hover:bg-emerald-50/50 group ${index === 0 ? 'rounded-t-3xl' : ''} ${index === filteredWorkers.length - 1 ? 'rounded-b-3xl' : ''}`}
                                    >
                                        <Link
                                            to={`/admin/employee-scoreboard/${worker._id}`}
                                            className="flex items-center justify-between p-5 lg:p-6 transition-all duration-300 group-hover:-translate-y-0.5"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="relative">
                                                    <div className="p-4 bg-gradient-to-r from-emerald-100 to-green-100 rounded-2xl text-emerald-600 shadow-md">
                                                        <User className="h-8 w-8" />
                                                    </div>
                                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                                                        <span className="text-white text-xs font-bold">{index + 1}</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-xl text-gray-800 group-hover:text-emerald-700 transition-colors">
                                                        {worker.name}
                                                    </p>
                                                    <p className="text-emerald-600 font-medium flex items-center gap-2">
                                                        <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg text-sm">
                                                            ID: {worker.workerId}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <ChevronsRight className="h-6 w-6 text-emerald-400 group-hover:text-emerald-600 transition-all duration-300 group-hover:translate-x-1" />
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-16">
                                <div className="p-5 bg-emerald-100/50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                                    <Search className="h-12 w-12 text-emerald-500" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-2">No employees found</h3>
                                <p className="text-emerald-600 max-w-md mx-auto">
                                    No employees match your search criteria. Try adjusting your search term.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            <style>{`
                @keyframes float1 {
                    0% { transform: translate(-48px, -48px); }
                    50% { transform: translate(-60px, -60px); }
                    100% { transform: translate(-48px, -48px); }
                }
                @keyframes float2 {
                    0% { transform: translate(48px, 48px); }
                    50% { transform: translate(60px, 60px); }
                    100% { transform: translate(48px, 48px); }
                }
                .animate-float1 { animation: float1 6s ease-in-out infinite; }
                .animate-float2 { animation: float2 8s ease-in-out infinite; }
            `}</style>
        </div>
    );
}

export default EmployeeScoreboardList;