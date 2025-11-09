import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { ArrowLeft, Trophy, Calendar, Search, User, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function ScoreboardPage() {
    const navigate = useNavigate();
    const [scores, setScores] = useState([]);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedWorkerId, setSelectedWorkerId] = useState('');
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchWorkers = async () => {
            try {
                const res = await api.get('/workers');
                setWorkers(res.data);
            } catch (err) {
                console.error("Failed to fetch workers:", err);
            }
        };
        fetchWorkers();
    }, []);

    useEffect(() => {
        const fetchScores = async () => {
            setLoading(true);
            setError('');
            try {
                let url = '/tests/scores';
                const params = new URLSearchParams();
                
                if (selectedDate) {
                    params.append('date', selectedDate);
                }
                if (selectedWorkerId) {
                    params.append('workerId', selectedWorkerId);
                }

                if (params.toString()) {
                    url = `${url}?${params.toString()}`;
                }
                
                const res = await api.get(url);
                setScores(res.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load scoreboard.');
            } finally {
                setLoading(false);
            }
        };
        fetchScores();
    }, [selectedDate, selectedWorkerId]);
    
    const getMedal = (index) => {
        if (index === 0) return '🥇';
        if (index === 1) return '🥈';
        if (index === 2) return '🥉';
        return null;
    };

    const handleWorkerChange = (e) => {
        setSelectedWorkerId(e.target.value);
    };

    // Filter scores based on search term
    const filteredScores = scores.filter(score => {
        const workerName = score.worker?.name?.toLowerCase() || '';
        const workerId = score.worker?.workerId?.toLowerCase() || '';
        const searchTermLower = searchTerm.toLowerCase();
        return workerName.includes(searchTermLower) || workerId.includes(searchTermLower);
    });

    // Calculate statistics
    const calculateStats = () => {
        if (filteredScores.length === 0) return { totalParticipants: 0, avgScore: 0, highestScore: 0 };
        
        const totalParticipants = filteredScores.length;
        const totalScore = filteredScores.reduce((sum, entry) => {
            const score = selectedDate || selectedWorkerId ? entry.score : entry.totalScore;
            const total = selectedDate || selectedWorkerId ? entry.totalQuestions : entry.totalPossibleScore;
            return sum + (total > 0 ? (score / total) * 100 : 0);
        }, 0);
        const avgScore = totalParticipants > 0 ? Math.round(totalScore / totalParticipants) : 0;
        
        const highestScore = Math.max(...filteredScores.map(entry => {
            const score = selectedDate || selectedWorkerId ? entry.score : entry.totalScore;
            const total = selectedDate || selectedWorkerId ? entry.totalQuestions : entry.totalPossibleScore;
            return total > 0 ? Math.round((score / total) * 100) : 0;
        }));
        
        return { totalParticipants, avgScore, highestScore };
    };

    const stats = calculateStats();

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 text-gray-800 p-4 flex flex-col items-center relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-emerald-200/30 to-transparent rounded-full blur-3xl -translate-x-32 -translate-y-32 animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-teal-200/30 to-transparent rounded-full blur-3xl translate-x-32 translate-y-32 animate-pulse"></div>
            
            <div className="w-full max-w-6xl mx-auto my-8 px-2 sm:px-4 py-6 glassy-card rounded-3xl shadow-2xl relative z-10">
                {/* Header Section */}
                <div className="mb-8 text-center">
                    <div className="flex justify-between items-center mb-6">
                        <Button
                            onClick={() => navigate(-1)}
                            variant="tertiary"
                            size="md"
                            className="flex items-center gap-2 text-emerald-600 hover:text-emerald-800 font-semibold transition"
                        >
                            <ArrowLeft size={18} />
                            Back
                        </Button>
                        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                            Global Scoreboard
                        </h1>
                        <div className="w-24"></div> {/* Spacer for alignment */}
                    </div>
                    
                    <p className="text-emerald-700 max-w-2xl mx-auto">
                        Track employee performance and achievements across all departments
                    </p>
                </div>

                {/* Stats Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/50 rounded-2xl p-5 shadow-lg">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-emerald-100 rounded-xl">
                                <User className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-emerald-600 font-medium">Participants</p>
                                <p className="text-2xl font-bold text-gray-800">{stats.totalParticipants}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/50 rounded-2xl p-5 shadow-lg">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-emerald-100 rounded-xl">
                                <TrendingUp className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-emerald-600 font-medium">Avg. Score</p>
                                <p className="text-2xl font-bold text-gray-800">{stats.avgScore}%</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/50 rounded-2xl p-5 shadow-lg">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-emerald-100 rounded-xl">
                                <Trophy className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-emerald-600 font-medium">Top Score</p>
                                <p className="text-2xl font-bold text-gray-800">{stats.highestScore}%</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter Section */}
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 mb-8 border border-emerald-100/50 shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search Input */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                            <input
                                type="text"
                                placeholder="Search employees..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-emerald-200 rounded-xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white"
                            />
                        </div>
                        
                        {/* Employee Filter */}
                        <select
                            value={selectedWorkerId}
                            onChange={handleWorkerChange}
                            className="w-full p-3 border border-emerald-200 rounded-xl focus:ring focus:ring-emerald-200 bg-white"
                        >
                            <option value="">All Employees</option>
                            {workers.map(worker => (
                                <option key={worker._id} value={worker._id}>{worker.name}</option>
                            ))}
                        </select>
                        
                        {/* Date Filter */}
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-emerald-200 rounded-xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white"
                            />
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <span className="text-emerald-700 font-semibold text-lg">Loading scoreboard...</span>
                    </div>
                ) : error ? (
                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
                        <p className="text-rose-600 font-semibold">{error}</p>
                        <Button 
                            onClick={() => window.location.reload()} 
                            className="mt-4 bg-rose-500 hover:bg-rose-600 text-white"
                        >
                            Try Again
                        </Button>
                    </div>
                ) : filteredScores.length === 0 ? (
                    <div className="flex flex-col items-center py-16 bg-white/50 rounded-2xl border border-emerald-100/50">
                        <div className="p-5 bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mb-6">
                            <Trophy className="h-10 w-10 text-emerald-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">No scores available</h3>
                        <p className="text-emerald-600 max-w-md text-center">
                            {searchTerm || selectedDate || selectedWorkerId 
                                ? "No results match your filters. Try adjusting your search criteria." 
                                : "No test scores have been recorded yet."}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-emerald-100/50 shadow-sm">
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-5">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <Trophy className="h-5 w-5" />
                                Leaderboard
                            </h2>
                        </div>
                        
                        <div className="bg-white">
                            {filteredScores
                                .sort((a, b) => {
                                    const scoreA = selectedDate || selectedWorkerId ? a.score : a.totalScore;
                                    const totalA = selectedDate || selectedWorkerId ? a.totalQuestions : a.totalPossibleScore;
                                    const percentageA = totalA > 0 ? (scoreA / totalA) * 100 : 0;
                                    
                                    const scoreB = selectedDate || selectedWorkerId ? b.score : b.totalScore;
                                    const totalB = selectedDate || selectedWorkerId ? b.totalQuestions : b.totalPossibleScore;
                                    const percentageB = totalB > 0 ? (scoreB / totalB) * 100 : 0;
                                    
                                    return percentageB - percentageA;
                                })
                                .map((scoreEntry, idx) => {
                                    const medal = getMedal(idx);
                                    const score = selectedDate || selectedWorkerId ? scoreEntry.score : scoreEntry.totalScore;
                                    const total = selectedDate || selectedWorkerId ? scoreEntry.totalQuestions : scoreEntry.totalPossibleScore;
                                    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
                                    
                                    // Highlight for top 3
                                    const isTopThree = idx < 3;
                                    const rowClass = isTopThree 
                                        ? idx === 0 
                                            ? 'bg-gradient-to-r from-amber-50 to-amber-100/50 border-l-4 border-amber-400' 
                                            : idx === 1 
                                                ? 'bg-gradient-to-r from-gray-50 to-gray-100/50 border-l-4 border-gray-400' 
                                                : 'bg-gradient-to-r from-orange-50 to-orange-100/50 border-l-4 border-orange-400'
                                        : 'hover:bg-emerald-50/50';
                                    
                                    return (
                                        <div
                                            key={scoreEntry._id || scoreEntry.worker?._id}
                                            className={`transition-all duration-300 ${rowClass} border-b border-emerald-100 last:border-b-0`}
                                        >
                                            <div className="grid grid-cols-12 gap-4 p-4 items-center">
                                                <div className="col-span-1 flex justify-center">
                                                    {medal ? (
                                                        <span className="text-2xl">{medal}</span>
                                                    ) : (
                                                        <span className="text-gray-500 font-medium text-lg">#{idx + 1}</span>
                                                    )}
                                                </div>
                                                
                                                <div className="col-span-5">
                                                    <div className="font-bold text-gray-800 text-lg">
                                                        {scoreEntry.worker ? scoreEntry.worker.name : 'N/A'}
                                                    </div>
                                                    <div className="text-gray-600 text-sm">
                                                        ID: {scoreEntry.worker ? scoreEntry.worker.workerId : 'N/A'}
                                                    </div>
                                                </div>
                                                
                                                <div className="col-span-4">
                                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                        <div 
                                                            className={`h-2.5 rounded-full ${
                                                                percentage >= 80 ? 'bg-emerald-500' : 
                                                                percentage >= 60 ? 'bg-teal-500' : 
                                                                percentage >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                                                            }`}
                                                            style={{ width: `${percentage}%` }}
                                                        ></div>
                                                    </div>
                                                    <div className="flex justify-between text-sm mt-1">
                                                        <span className="text-gray-600">{percentage}%</span>
                                                        <span className="font-medium text-gray-800">
                                                            {score} / {total}
                                                        </span>
                                                    </div>
                                                </div>
                                                
                                                <div className="col-span-2 flex justify-end">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                                                        percentage >= 80 ? 'bg-emerald-100 text-emerald-800' : 
                                                        percentage >= 60 ? 'bg-teal-100 text-teal-800' : 
                                                        percentage >= 40 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                                                    }`}>
                                                        {percentage >= 80 ? 'Excellent' : 
                                                         percentage >= 60 ? 'Good' : 
                                                         percentage >= 40 ? 'Average' : 'Needs Work'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ScoreboardPage;