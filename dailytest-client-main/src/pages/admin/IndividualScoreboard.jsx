import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, ArrowLeft, BarChart2, Hash, User, TrendingUp, Target } from 'lucide-react';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';

function IndividualScoreboard() {
    const { workerId } = useParams();
    const navigate = useNavigate();
    const [scores, setScores] = useState([]);
    const [worker, setWorker] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        return () => setIsMounted(false);
    }, []);

    const fetchWorkerDetails = useCallback(async () => {
        try {
            // This assumes you have an endpoint to get a single worker's details
            // If not, you might need to fetch all workers and find the one by ID
            const res = await api.get(`/workers/${workerId}`);
            setWorker(res.data);
        } catch (err) {
            setError('Failed to load employee details.');
            console.error(err);
        }
    }, [workerId]);

    const fetchScores = useCallback(async (dateFilter) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ workerId });
            if (dateFilter) {
                params.append('date', dateFilter);
            }
            const res = await api.get(`/tests/scores?${params.toString()}`);
            setScores(res.data);
        } catch (err) {
            setError('Failed to load scores for this employee.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [workerId]);

    useEffect(() => {
        fetchWorkerDetails();
        fetchScores(); // Initial fetch without date filter
    }, [fetchWorkerDetails, fetchScores]);

    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
        fetchScores(e.target.value);
    };

    // Calculate statistics
    const calculateStats = () => {
        if (scores.length === 0) return { avgScore: 0, bestScore: 0, totalTests: 0 };
        
        const totalTests = scores.length;
        const totalScore = scores.reduce((sum, attempt) => sum + attempt.score, 0);
        const totalPossible = scores.reduce((sum, attempt) => sum + attempt.totalQuestions, 0);
        const avgScore = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;
        const bestScore = Math.max(...scores.map(attempt => 
            attempt.totalQuestions > 0 ? Math.round((attempt.score / attempt.totalQuestions) * 100) : 0
        ));
        
        return { avgScore, bestScore, totalTests };
    };

    const stats = calculateStats();

    if (loading && !worker) {
        return <Loader />;
    }

    if (error && !worker) {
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
                    {/* Back Button */}
                    <div className="mb-8">
                        <Button
                            type="button"
                            onClick={() => navigate('/admin/employee-scoreboard')}
                            variant="tertiary"
                            size="md"
                            className="flex items-center gap-2 text-emerald-600 hover:text-emerald-800 font-semibold transition-all duration-300 hover:scale-105"
                        >
                            <ArrowLeft size={18} />
                            Back to Employee List
                        </Button>
                    </div>

                    {worker && (
                        <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/30 rounded-3xl shadow-xl p-6 mb-8">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                                <div className="flex items-center gap-5">
                                    <div className="relative">
                                        <div className="p-4 bg-gradient-to-r from-emerald-100 to-green-100 rounded-2xl text-emerald-600 shadow-lg">
                                            <User className="h-10 w-10" />
                                        </div>
                                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                                            <Target className="h-4 w-4 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <h1 className="text-3xl lg:text-4xl font-bold text-gray-800">{worker.name}'s Scoreboard</h1>
                                        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-2 text-emerald-700">
                                            <p className="flex items-center gap-2 font-medium">
                                                <Hash size={16} /> 
                                                <span className="bg-emerald-100 px-2 py-1 rounded-lg">ID: {worker.workerId}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Performance Summary */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-emerald-50 rounded-2xl p-4 text-center border border-emerald-100">
                                        <p className="text-sm text-emerald-600 font-medium">Avg. Score</p>
                                        <p className="text-2xl font-bold text-emerald-700">{stats.avgScore}%</p>
                                    </div>
                                    <div className="bg-emerald-50 rounded-2xl p-4 text-center border border-emerald-100">
                                        <p className="text-sm text-emerald-600 font-medium">Best Score</p>
                                        <p className="text-2xl font-bold text-emerald-700">{stats.bestScore}%</p>
                                    </div>
                                    <div className="bg-emerald-50 rounded-2xl p-4 text-center border border-emerald-100">
                                        <p className="text-sm text-emerald-600 font-medium">Tests</p>
                                        <p className="text-2xl font-bold text-emerald-700">{stats.totalTests}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-gradient-to-br from-white to-emerald-50/30 backdrop-blur-xl border border-white/30 rounded-3xl shadow-xl p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl text-white shadow-lg">
                                    <BarChart2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-2xl lg:text-3xl font-bold text-gray-800">Test History</h2>
                                    <p className="text-emerald-600">Detailed performance records</p>
                                </div>
                            </div>
                            
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={handleDateChange}
                                    className="pl-12 pr-4 py-3 border border-emerald-200 rounded-2xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <Loader />
                        ) : error ? (
                            <p className="text-red-500 text-center py-4">{error}</p>
                        ) : scores.length > 0 ? (
                            <div className="overflow-x-auto border border-emerald-100 rounded-2xl bg-white/50 backdrop-blur-sm">
                                <table className="min-w-full divide-y divide-emerald-100">
                                    <thead className="bg-emerald-50/80">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Topic</th>
                                            <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Questions</th>
                                            <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Score</th>
                                            <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Percentage</th>
                                            <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Result</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white/80 divide-y divide-emerald-100">
                                        {scores.map((attempt, index) => {
                                            const percentage = attempt.totalQuestions > 0 ? 
                                                Math.round((attempt.score / attempt.totalQuestions) * 100) : 0;
                                            const isPassing = percentage >= 75;
                                            const isAverage = percentage >= 50 && percentage < 75;
                                            
                                            return (
                                                <tr 
                                                    key={attempt._id} 
                                                    className={`transition-all duration-300 hover:bg-emerald-50/50 ${index % 2 === 0 ? 'bg-white' : 'bg-emerald-50/30'}`}
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                                                        {new Date(attempt.createdAt).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold">
                                                        {attempt.topic || 'General'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {attempt.totalQuestions}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-800">
                                                        {attempt.score} / {attempt.totalQuestions}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">
                                                        <span className={`px-3 py-1 rounded-full ${
                                                            isPassing ? 'bg-emerald-100 text-emerald-800' :
                                                            isAverage ? 'bg-amber-100 text-amber-800' :
                                                            'bg-rose-100 text-rose-800'
                                                        }`}>
                                                            {percentage}%
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                            isPassing ? 'bg-emerald-500 text-white' :
                                                            isAverage ? 'bg-amber-500 text-white' :
                                                            'bg-rose-500 text-white'
                                                        }`}>
                                                            {isPassing ? 'EXCELLENT' : isAverage ? 'GOOD' : 'NEEDS IMPROVEMENT'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-16">
                                <div className="p-5 bg-emerald-100/50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                                    <BarChart2 className="h-12 w-12 text-emerald-500" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-2">No test attempts found</h3>
                                <p className="text-emerald-600 max-w-md mx-auto">
                                    {selectedDate ? "No tests were taken on this date." : "This employee has not taken any tests yet."}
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

export default IndividualScoreboard;