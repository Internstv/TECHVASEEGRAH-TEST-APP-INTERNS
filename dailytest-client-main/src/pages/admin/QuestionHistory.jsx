// frontend/src/pages/admin/QuestionHistory.jsx
import React from 'react';
import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import jsPDF from 'jspdf';
import { Search, Filter, Download, BookOpen, Calendar, User, BarChart3 } from 'lucide-react';
import Loader from '../../components/common/Loader';

function QuestionHistory() {
    const [questions, setQuestions] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({ topic: '' });
    const [selectedWorkerId, setSelectedWorkerId] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [showResults, setShowResults] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const fetchWorkers = async () => {
            try {
                const workersRes = await api.get('/workers');
                setWorkers(workersRes.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load employees.');
            }
        };
        fetchWorkers();
    }, []);

    const fetchQuestions = useCallback(async () => {
        setLoading(true);
        setError('');
        setMessage('');
        try {
            const params = new URLSearchParams();
            if (filters.topic) {
                params.append('topic', filters.topic);
            }
            if (selectedDate) {
                params.append('date', selectedDate);
            }
            // MODIFIED: This is the critical line to ensure workerId is passed
            if (selectedWorkerId) {
                params.append('workerId', selectedWorkerId);
            }

          // This is the correct endpoint for fetching all question history
const res = await api.get(`/questions?${params.toString()}`);
         setQuestions(res.data.questions); // Correctly access the 'questions' array from the response object
setShowResults(true);

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch questions.');
            setQuestions([]);
            setShowResults(false);
        } finally {
            setLoading(false);
        }
    }, [filters, selectedDate, selectedWorkerId]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        if (name === 'workerId') {
            setSelectedWorkerId(value);
        } else {
            setFilters({ ...filters, [name]: value });
        }
    };
    
    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setShowResults(false);
        fetchQuestions();
    };

    const filteredAndSearchedQuestions = questions.filter(question => {
        const matchesSearch = searchTerm.toLowerCase() === '' ||
                              question.questionText.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              question.topic.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    const handleDownloadPdf = () => {
        const doc = new jsPDF();
        let yPos = 10;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.text('Question History Report', 10, yPos);
        yPos += 10;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);
        doc.text(`Topic: ${filters.topic || 'All Topics'}`, 10, yPos);
        yPos += 7;
        doc.text(`Date: ${selectedDate || 'All Dates'}`, 10, yPos);
        yPos += 10;

        if (filteredAndSearchedQuestions.length === 0) {
            doc.text('No questions found for the selected criteria.', 10, yPos);
            doc.save('question_history_report.pdf');
            return;
        }

        doc.setFontSize(10);
        let questionNumber = 1;
        const startX = 10;
        const lineHeight = 5;

        filteredAndSearchedQuestions.forEach(question => {
            if (yPos + (question.options.length * lineHeight) + 30 > doc.internal.pageSize.height - 10) {
                doc.addPage();
                yPos = 10;
            }

            doc.setFont('helvetica', 'bold');
            doc.text(`${questionNumber}. ${question.questionText}`, startX, yPos);
            yPos += lineHeight * 1.5;

            doc.setFont('helvetica', 'normal');
            question.options.forEach((option, index) => {
                const optionChar = String.fromCharCode(97 + index);
                doc.text(`   ${optionChar}) ${option}`, startX, yPos);
                yPos += lineHeight;
            });

            doc.text(`   ✔ Correct Answer: ${question.correctAnswer + 1}`, startX, yPos);
            yPos += lineHeight;
            
            // MODIFIED: Display who the question was generated for
            doc.text(`   Generated for: ${question.worker?.name} (${question.worker?.workerId})`, startX, yPos);
            yPos += lineHeight;

            doc.text(`   Difficulty: ${question.difficulty || 'N/A'}`, startX, yPos);
            yPos += lineHeight * 2;

            questionNumber++;
        });

        doc.save('question_history_report.pdf');
        setMessage('PDF generated successfully!');
    };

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
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-4 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl text-white shadow-lg">
                                <BookOpen className="w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent">
                                    Question History
                                </h1>
                                <p className="text-lg text-emerald-700 font-medium mt-2">
                                    View and manage all generated questions with filtering options.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Filter Form */}
                    <div className="bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/30 rounded-3xl shadow-xl p-6 mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-emerald-100 rounded-xl">
                                <Filter className="w-5 h-5 text-emerald-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-800">Filter Questions</h2>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label htmlFor="filterEmployee" className="block text-sm font-semibold text-emerald-700 mb-2">Filter by Employee</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User className="h-5 w-5 text-emerald-500" />
                                        </div>
                                        <select
                                            id="filterEmployee"
                                            name="workerId"
                                            value={selectedWorkerId}
                                            onChange={handleFilterChange}
                                            className="w-full pl-10 pr-4 py-3 border border-emerald-200 rounded-xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                        >
                                            <option value="">All Employees</option>
                                            {workers.map(worker => (
                                                <option key={worker._id} value={worker._id}>
                                                    {worker.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                
                                <div>
                                    <label htmlFor="selectedDate" className="block text-sm font-semibold text-emerald-700 mb-2">Filter by Date Generated</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Calendar className="h-5 w-5 text-emerald-500" />
                                        </div>
                                        <input
                                            id="selectedDate"
                                            name="selectedDate"
                                            type="date"
                                            value={selectedDate}
                                            onChange={handleDateChange}                          
                                            className="w-full pl-10 pr-4 py-3 border border-emerald-200 rounded-xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label htmlFor="filterTopic" className="block text-sm font-semibold text-emerald-700 mb-2">Filter by Topic (Optional)</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <BookOpen className="h-5 w-5 text-emerald-500" />
                                        </div>
                                        <input
                                            id="filterTopic"
                                            name="topic"
                                            type="text"
                                            value={filters.topic}
                                            onChange={handleFilterChange}
                                            placeholder="Enter topic..."
                                            className="w-full pl-10 pr-4 py-3 border border-emerald-200 rounded-xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <Button
                                type="submit"
                                disabled={loading}
                                variant="primary"
                                size="xl"
                                curve="quad"
                                className="w-full focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 font-bold text-lg py-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Loading Questions...</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center gap-2">
                                        <Filter className="w-5 h-5" />
                                        <span>View Questions</span>
                                    </div>
                                )}
                            </Button>
                        </form>
                    </div>

                    {/* Messages */}
                    {message && (
                        <div className="mb-6 p-4 bg-emerald-100 border border-emerald-200 rounded-2xl text-emerald-700 font-medium animate-fade-in">
                            {message}
                        </div>
                    )}
                    {error && (
                        <div className="mb-6 p-4 bg-red-100 border border-red-200 rounded-2xl text-red-700 font-medium animate-fade-in">
                            {error}
                        </div>
                    )}

                    {/* Results Section */}
                    {showResults && (
                        <div className="bg-gradient-to-br from-white to-emerald-50/30 backdrop-blur-xl border border-white/30 rounded-3xl shadow-xl p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl text-white shadow-lg">
                                        <BarChart3 className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl lg:text-3xl font-bold text-gray-800">Questions Found</h2>
                                        <p className="text-emerald-600">
                                            <span className="font-bold text-emerald-700">{filteredAndSearchedQuestions.length}</span> questions match your criteria
                                        </p>
                                    </div>
                                </div>
                                
                                {filteredAndSearchedQuestions.length > 0 && (
                                    <Button
                                        onClick={handleDownloadPdf}
                                        variant="primary"
                                        size="lg"
                                        curve="quad"
                                        className="flex items-center gap-2 font-bold py-3 px-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
                                    >
                                        <Download className="w-5 h-5" />
                                        Download PDF Report
                                    </Button>
                                )}
                            </div>
                            
                            {/* Search Bar */}
                            <div className="mb-6">
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Search className="h-5 w-5 text-emerald-500" />
                                    </div>
                                    <input
                                        label="Search Questions"
                                        type="text"
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                        placeholder="Search question text or topic..."
                                        className="w-full pl-12 pr-4 py-4 text-lg border border-emerald-200 rounded-2xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                    />
                                </div>
                            </div>

                            {loading ? (
                                <div className="flex justify-center py-12">
                                    <Loader />
                                </div>
                            ) : filteredAndSearchedQuestions.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="p-5 bg-emerald-100/50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                                        <Search className="h-12 w-12 text-emerald-500" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-800 mb-2">No questions found</h3>
                                    <p className="text-emerald-600 max-w-md mx-auto">
                                        No questions match your search criteria. Try adjusting your filters or search term.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto border border-emerald-100 rounded-2xl bg-white/50 backdrop-blur-sm">
                                    <table className="min-w-full divide-y divide-emerald-100">
                                        <thead className="bg-emerald-50/80">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Question Text</th>
                                                <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Options</th>
                                                <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Correct Answer</th>
                                                <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Generated For</th>
                                                <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Topic</th>
                                                <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Difficulty</th>
                                                <th className="px-6 py-4 text-left text-sm font-bold text-emerald-700 uppercase tracking-wider">Date Generated</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white/80 divide-y divide-emerald-100">
                                            {filteredAndSearchedQuestions.map((question, index) => (
                                                <tr 
                                                    key={question._id} 
                                                    className={`transition-all duration-300 hover:bg-emerald-50/50 ${index % 2 === 0 ? 'bg-white' : 'bg-emerald-50/30'}`}
                                                >
                                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 max-w-xs">
                                                        {question.questionText}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-700">
                                                        <ul className="list-disc list-inside space-y-1">
                                                            {question.options.map((opt, i) => (
                                                                <li key={i} className={i === question.correctAnswer ? 'font-bold text-emerald-600' : ''}>
                                                                    {String.fromCharCode(97 + i)}) {opt}
                                                                    {i === question.correctAnswer && (
                                                                        <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full">Correct</span>
                                                                    )}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm font-bold text-emerald-700">
                                                        {String.fromCharCode(65 + question.correctAnswer)}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-700">
                                                        <div className="flex items-center gap-2">
                                                            <div className="p-1.5 bg-emerald-100 rounded-lg">
                                                                <User className="w-4 h-4 text-emerald-600" />
                                                            </div>
                                                            <div>
                                                                <div className="font-medium">{question.worker?.name || 'N/A'}</div>
                                                                <div className="text-xs text-gray-500">{question.worker?.workerId || ''}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm font-medium text-emerald-700">
                                                        {question.topic}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                            question.difficulty === 'Hard' ? 'bg-rose-100 text-rose-800' :
                                                            question.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800' :
                                                            question.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {question.difficulty || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-700">
                                                        {new Date(question.createdAt).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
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
                @keyframes fade-in {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-float1 { animation: float1 6s ease-in-out infinite; }
                .animate-float2 { animation: float2 8s ease-in-out infinite; }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
}

export default QuestionHistory;