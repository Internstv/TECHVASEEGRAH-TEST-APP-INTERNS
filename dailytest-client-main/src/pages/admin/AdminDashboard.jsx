import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth.jsx';
import {
    Users, Sparkles, Trophy, Clock,
    TrendingUp, Award, Activity, BarChart3, Star, Zap,
    Briefcase, Brain, Crown, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button.jsx';

function AdminDashboard() {
    const { user } = useAuth();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalEmployees: 0,
        questionsGenerated: 0,
        activeTests: 0,
        avgScore: 0,
        topPerformer: 'N/A',
        latestTopic: 'N/A',
    });
    const [animatedNumbers, setAnimatedNumbers] = useState({
        totalEmployees: 0,
        questionsGenerated: 0,
        activeTests: 0,
        avgScore: 0
    });
    const [isMounted, setIsMounted] = useState(false);

    // --- MOUNTING EFFECT ---
    useEffect(() => {
        setIsMounted(true);
        return () => setIsMounted(false);
    }, []);

    // --- DATA FETCHING ---
    // This hook runs once when the component loads to fetch all necessary data.
    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                // Fetch all data points in parallel for maximum efficiency.
                const [workersRes, questionsStatsRes, scoresRes, allAttemptsRes, questionsHistoryRes] = await Promise.all([
                    api.get('/workers'),
                    api.get('/questions/stats'),
                    api.get('/tests/scores'), // Gets scoreboard data (completed tests)
                    api.get('/tests/scores?date=&workerId='), // Gets all attempts to count active ones
                    api.get('/questions') // Gets question history to find the latest topic
                ]);

                // 1. Calculate Total Employees
                const totalEmployees = workersRes.data?.length || 0;

                // 2. Get Total Questions Generated
                const questionsGenerated = questionsStatsRes.data?.summary?.totalQuestions || 0;

                // 3. Find Active (In-Progress) Tests
                const activeTests = allAttemptsRes.data.filter(attempt => attempt.status === 'in-progress').length;

                // 4. Calculate Average Score from all completed tests
                const completedScores = scoresRes.data;
                let avgScore = 0;
                if (completedScores && completedScores.length > 0) {
                    const totalScoreSum = completedScores.reduce((acc, curr) => acc + (curr.totalScore || 0), 0);
                    const totalPossibleScoreSum = completedScores.reduce((acc, curr) => acc + (curr.totalPossibleScore || 0), 0);
                    if (totalPossibleScoreSum > 0) {
                        avgScore = Math.round((totalScoreSum / totalPossibleScoreSum) * 100);
                    }
                }

                // 5. Find the Top Performer from the scoreboard data (which is pre-sorted by score)
                const topPerformer = completedScores.length > 0 ? completedScores[0].worker.name : 'N/A';

                // 6. Find the Latest Topic from the most recent question
                const latestTopic = questionsHistoryRes.data.questions.length > 0
                    ? questionsHistoryRes.data.questions[0].topic
                    : 'N/A';

                setStats({
                    totalEmployees,
                    questionsGenerated,
                    activeTests,
                    avgScore,
                    topPerformer,
                    latestTopic
                });

            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
                // You can set a global error state here to show a toast or message
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // --- ANIMATION EFFECT ---
    // This effect creates the "counting up" animation for the numbers once data is loaded.
    useEffect(() => {
        if (!loading) {
            const duration = 1500; // Animation duration in ms
            const steps = 50;
            const stepDuration = duration / steps;
            let currentStep = 0;

            const timer = setInterval(() => {
                currentStep++;
                const progress = currentStep / steps;
                // An ease-out function makes the animation start fast and slow down at the end.
                const easeOut = 1 - Math.pow(1 - progress, 4);

                setAnimatedNumbers({
                    totalEmployees: Math.floor(stats.totalEmployees * easeOut),
                    questionsGenerated: Math.floor(stats.questionsGenerated * easeOut),
                    activeTests: Math.floor(stats.activeTests * easeOut),
                    avgScore: Math.floor(stats.avgScore * easeOut)
                });

                if (currentStep >= steps) {
                    clearInterval(timer);
                    // Ensure the final numbers are exact
                    setAnimatedNumbers({
                        totalEmployees: stats.totalEmployees,
                        questionsGenerated: stats.questionsGenerated,
                        activeTests: stats.activeTests,
                        avgScore: stats.avgScore
                    });
                }
            }, stepDuration);

            return () => clearInterval(timer);
        }
    }, [loading, stats]);


    // --- TIME & DATE ---
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000); // Update every second
        return () => clearInterval(timer);
    }, []);

    const formatTime = (date) => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const formatDate = (date) => date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // --- DYNAMIC UI DATA ---
    // These arrays now use the live data from the 'stats' and 'animatedNumbers' states.
    const shortcuts = [
        {
            title: "Manage Employees",
            description: "Add, edit, or remove employee accounts from the system.",
            icon: <Users className="w-8 h-8" />,
            floatingIcon: <Briefcase className="w-6 h-6" />,
            color: "from-green-500 via-emerald-500 to-teal-500",
            shadowColor: "shadow-green-500/30",
            stats: `${animatedNumbers.totalEmployees} Active`,
            link: "/admin/workers"
        },
        {
            title: "Generate Questions",
            description: "Generate AI-based MCQ questions for your employees.",
            icon: <Sparkles className="w-8 h-8" />,
            floatingIcon: <Brain className="w-6 h-6" />,
            color: "from-purple-500 via-violet-500 to-purple-600",
            shadowColor: "shadow-purple-500/30",
            stats: `${animatedNumbers.questionsGenerated} Generated`,
            link: "/admin/questions"
        },
        {
            title: "View Scoreboard",
            description: "Track performance on the cumulative scoreboard.",
            icon: <Trophy className="w-8 h-8" />,
            floatingIcon: <Crown className="w-6 h-6" />,
            color: "from-amber-500 via-orange-500 to-red-500",
            shadowColor: "shadow-amber-500/30",
            stats: "View Rankings",
            link: "/scoreboard"
        }
    ];

    const quickStats = [
        { label: "Total Employees", value: animatedNumbers.totalEmployees, icon: <Users className="w-5 h-5" />, color: "text-green-600", bgColor: "bg-green-50", borderColor: "border-green-200" },
        { label: "Questions Generated", value: animatedNumbers.questionsGenerated, icon: <Sparkles className="w-5 h-5" />, color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200" },
        { label: "Active Tests", value: animatedNumbers.activeTests, icon: <Activity className="w-5 h-5" />, color: "text-green-600", bgColor: "bg-green-50", borderColor: "border-green-200" },
        { label: "Avg. Score", value: `${animatedNumbers.avgScore}%`, icon: <Star className="w-5 h-5" />, color: "text-amber-600", bgColor: "bg-amber-50", borderColor: "border-amber-200" }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
            {/* Enhanced animated background elements */}
            <div className={`absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-emerald-200/20 to-transparent rounded-full blur-2xl -translate-x-32 -translate-y-32 ${isMounted ? 'animate-float1' : ''}`}></div>
            <div className={`absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-green-200/20 to-transparent rounded-full blur-2xl translate-x-32 translate-y-32 ${isMounted ? 'animate-float2' : ''}`}></div>
            <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-r from-emerald-300/10 to-teal-300/10 rounded-full blur-2xl ${isMounted ? 'animate-pulse' : ''}`}></div>

            <div className="relative z-10 p-3 sm:p-4 lg:p-5">
                {/* Header Section */}
                <div className="mb-5 lg:mb-7">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Admin Dashboard</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent mb-2">
                                Welcome back, {user?.name || 'Admin'}! 👋
                            </h1>
                            <p className="text-base sm:text-lg text-emerald-700 font-medium">
                                Here's what's happening with your team today.
                            </p>
                        </div>
                        <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/30 rounded-xl p-4 lg:p-5 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-md text-white">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <span className="text-xs font-semibold text-emerald-700">Current Time</span>
                            </div>
                            <div className="text-xl lg:text-2xl font-bold text-emerald-800 font-mono tracking-wider">
                                {formatTime(currentTime)}
                            </div>
                            <div className="text-xs text-emerald-600 mt-1 font-medium">
                                {formatDate(currentTime)}
                            </div>
                        </div>
                    </div>
                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 mb-5">
                        {quickStats.map((stat, index) => (
                            <div 
                                key={stat.label} 
                                className={`relative bg-gradient-to-br ${stat.bgColor} backdrop-blur-sm border ${stat.borderColor} rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden group`}
                            >
                                {/* Decorative elements */}
                                <div className="absolute -top-3 -right-3 w-16 h-16 bg-white rounded-full opacity-20 blur-xl group-hover:scale-150 transition-transform duration-500"></div>
                                <div className="absolute top-0 right-0 w-6 h-6 bg-white rounded-full opacity-10 blur-lg"></div>
                                
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className={`p-2 rounded-lg bg-white/80 backdrop-blur-sm ${stat.color} shadow-md`}>
                                            {stat.icon}
                                        </div>
                                        <div className="text-xs font-bold text-emerald-500 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                                            #{index + 1}
                                        </div>
                                    </div>
                                    <div className="text-xl lg:text-2xl font-bold text-gray-800 mb-1 group-hover:text-emerald-700 transition-colors">
                                        {loading ? (
                                            <div className="h-6 bg-gray-200 rounded animate-pulse w-3/4"></div>
                                        ) : (
                                            <div className="flex items-baseline gap-1">
                                                {stat.value}
                                                {stat.label === "Avg. Score" && (
                                                    <span className="text-xs text-emerald-500 font-medium">%</span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-600 font-medium flex items-center gap-1">
                                        {stat.label}
                                        <TrendingUp className={`w-3 h-3 ${stat.color}`} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Action Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 mb-7">
                    {shortcuts.map((item, index) => (
                        <Link 
                            to={item.link} 
                            key={item.title} 
                            className={`group relative bg-gradient-to-br ${item.color} rounded-2xl p-5 shadow-lg ${item.shadowColor} hover:shadow-xl transform transition-all duration-500 hover:-translate-y-1 hover:scale-[1.02] cursor-pointer overflow-hidden block`}
                        >
                            {/* Enhanced animated background elements */}
                            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
                            <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
                            
                            {/* Floating icon */}
                            <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-lg p-2 text-white group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                                {item.icon}
                            </div>
                            
                            <div className="relative z-10 h-full flex flex-col justify-between min-h-[180px]">
                                <div>
                                    <div className="bg-white/20 backdrop-blur-sm rounded-md px-2.5 py-1 inline-block mb-3">
                                        <span className="text-white/90 text-xs font-semibold">
                                            {loading ? <div className="h-4 bg-white/30 rounded animate-pulse w-16"></div> : item.stats}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-white/90 transition-colors">{item.title}</h3>
                                    <p className="text-white/90 leading-relaxed text-sm mb-4 pr-1">{item.description}</p>
                                </div>
                                <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/20">
                                    <Button 
                                        variant="tertiary" 
                                        size="sm" 
                                        curve="quad" 
                                        className="text-white border-white/30 bg-white/20 hover:bg-white/30 backdrop-blur-sm shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-1.5 group/btn px-3 py-1.5 rounded-lg border border-green-500/60 bg-green-500/10 text-green-700 font-semibold hover:bg-green-500/20 transition text-sm"
                                    >
                                        Go to Page
                                        <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform duration-300" />
                                    </Button>
                                    <div className="p-1.5 bg-white/10 rounded-md backdrop-blur-sm">
                                        {item.floatingIcon}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Recent Activity Section */}
                <div className="mt-5 lg:mt-7">
                    <div className="bg-gradient-to-br from-white to-emerald-50/30 backdrop-blur-xl border border-white/30 rounded-2xl p-5 sm:p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl text-white shadow-md">
                                    <BarChart3 className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800">Quick Overview</h2>
                                    <p className="text-gray-600 text-sm">Your dashboard at a glance</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-xs font-medium text-emerald-600">Live Data</span>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 shadow-sm hover:shadow-md transition-all duration-300 group hover:scale-[1.02]">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg text-white">
                                        <Award className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-sm">Top Performer</h3>
                                        <p className="text-xs text-gray-600">Highest scoring employee</p>
                                    </div>
                                </div>
                                <div className="pl-8">
                                    {loading ? (
                                        <div className="h-5 bg-green-200 rounded animate-pulse w-3/5"></div>
                                    ) : (
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-lg font-bold text-emerald-700">{stats.topPerformer}</span>
                                            <Crown className="w-4 h-4 text-amber-500" />
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-200 shadow-sm hover:shadow-md transition-all duration-300 group hover:scale-[1.02]">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="p-2 bg-gradient-to-r from-purple-500 to-violet-500 rounded-lg text-white">
                                        <Sparkles className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-sm">Latest Topic Generated</h3>
                                        <p className="text-xs text-gray-600">Most recent question set</p>
                                    </div>
                                </div>
                                <div className="pl-8">
                                    {loading ? (
                                        <div className="h-5 bg-purple-200 rounded animate-pulse w-4/5"></div>
                                    ) : (
                                        <span className="text-lg font-bold text-purple-700">{stats.latestTopic}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <style>{`
                @keyframes float1 {
                    0% { transform: translate(-32px, -32px); }
                    50% { transform: translate(-40px, -40px); }
                    100% { transform: translate(-32px, -32px); }
                }
                @keyframes float2 {
                    0% { transform: translate(32px, 32px); }
                    50% { transform: translate(40px, 40px); }
                    100% { transform: translate(32px, 32px); }
                }
                .animate-float1 { animation: float1 6s ease-in-out infinite; }
                .animate-float2 { animation: float2 8s ease-in-out infinite; }
            `}</style>
        </div>
    );
}

export default AdminDashboard;