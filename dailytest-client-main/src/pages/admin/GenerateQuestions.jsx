import React, { useState, useEffect, useRef, useMemo } from 'react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import CodeQuestionBuilder from '../../components/questions/CodeQuestionBuilder';
import {
    Plus, X, BookOpen, UserCheck, Settings, ChevronDown, ChevronUp,
    Search, Users, Clock, Zap, Target, Calendar, AlertCircle, CheckCircle,
    Filter, RefreshCw, Download, AlertTriangle, Loader2, Grid, List, Sliders,
    ArrowRight, ArrowLeft, Play, Eye, EyeOff, BarChart3, Hash
} from 'lucide-react';
import Loader from '../../components/common/Loader';
import { motion, AnimatePresence } from 'framer-motion';

// --- FINALIZED: Live Progress Indicator Component ---
const ProgressIndicator = ({ progress, totalWorkers, totalQuestions }) => {
    // This component will only show if generation is in progress OR it has just finished
    if (!progress.isGenerating && progress.percentage < 100) return null;

    const isFinished = !progress.isGenerating && progress.percentage === 100;

    // Calculate statistics from the polled data
    const completedWorkers = progress.result?.results?.length || 0;
    const failedWorkers = progress.result?.failedWorkers?.length || 0;
    const processedWorkers = completedWorkers + failedWorkers;
    const questionsGenerated = progress.result?.totalQuestionsGenerated || 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-6 right-6 bg-gradient-to-br from-white to-emerald-50/50 backdrop-blur-xl border border-white/30 rounded-2xl shadow-2xl p-5 z-50 w-full max-w-xs"
        >
            <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-gray-800 text-base">
                    {isFinished ? 'Generation Complete!' : 'Generation In Progress'}
                </h4>
                {isFinished ? (
                     <CheckCircle className="text-emerald-500" size={20} />
                ) : (
                    <Loader2 className="animate-spin text-emerald-500" size={20} />
                )}
            </div>

            <div className="space-y-2">
                {/* Overall Progress Bar */}
                <div>
                    <div className="flex justify-between text-xs font-medium text-gray-600 mb-1">
                        <span>Overall Progress</span>
                        <span className="font-semibold text-emerald-700">{progress.percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <motion.div
                            className="bg-gradient-to-r from-emerald-400 to-green-500 h-full rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress.percentage}%` }}
                            transition={{ duration: 0.5 }}
                        ></motion.div>
                    </div>
                </div>
                
                {/* Counters will now show the final values */}
                <div>
                    <div className="flex justify-between text-xs text-gray-600">
                        <span>Employees Processed</span>
                        <span className="font-semibold">{processedWorkers} / {totalWorkers}</span>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between text-xs text-gray-600">
                        <span>Questions Generated</span>
                        <span className="font-semibold">{questionsGenerated} / {totalQuestions}</span>
                    </div>
                </div>
            </div>

            {failedWorkers > 0 && (
                <div className="mt-2 text-xs text-red-600 font-semibold">
                    {failedWorkers} employee(s) encountered an issue.
                </div>
            )}
             <p className="text-xs text-gray-500 mt-3">
                {isFinished ? 'Process finished. You can close this widget.' : 'This is running in the background. You can navigate away from this page.'}
             </p>
        </motion.div>
    );
};

const Card = ({ title, children, icon: Icon, className = "", headerActions, subtitle }) => (
    <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-gradient-to-br from-white to-emerald-50/30 backdrop-blur-xl border border-white/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 ${className}`}
    >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border-b border-emerald-100/50 bg-gradient-to-r from-emerald-50/80 to-green-50/80 rounded-t-xl">
            <div className="flex items-center mb-1.5 sm:mb-0">
                {Icon && <Icon className="text-emerald-600 mr-1.5" size={18} />}
                <div>
                    <h3 className="text-base font-bold text-gray-800">{title}</h3>
                    {subtitle && <p className="text-xs text-gray-600 mt-0.5">{subtitle}</p>}
                </div>
            </div>
            {headerActions && <div className="flex items-center space-x-1.5">{headerActions}</div>}
        </div>
        <div className="p-3">{children}</div>
    </motion.div>
);

const Alert = ({ type, message, onClose, children }) => {
    const bgColor = type === 'error' ? 'bg-red-50/80 border-red-200' : type === 'warning' ? 'bg-orange-50/80 border-orange-200' : 'bg-emerald-50/80 border-emerald-200';
    const textColor = type === 'error' ? 'text-red-700' : type === 'warning' ? 'text-orange-700' : 'text-emerald-700';
    const iconColor = type === 'error' ? 'text-red-500' : type === 'warning' ? 'text-orange-500' : 'text-emerald-500';
    const Icon = type === 'error' ? AlertCircle : type === 'warning' ? AlertTriangle : CheckCircle;

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`${bgColor} backdrop-blur-sm border rounded-xl p-3 mb-4 flex items-start gap-2`}
        >
            <Icon className={`${iconColor} mt-0.5 flex-shrink-0`} size={18} />
            <div className="flex-1">
                {typeof message === 'string' ? (<p className={`${textColor} text-sm leading-relaxed`}>{message}</p>) : (<div className={`${textColor} text-sm leading-relaxed`}>{message}</div>)}
                {children}
            </div>
            {onClose && (
              <Button 
                type="button" 
                onClick={onClose}
                variant="tertiary"
                size="sm"
                className="text-gray-500 hover:text-red-600 hover:opacity-70"
              >
                <X size={14} />
              </Button>
            )}
        </motion.div>
    );
};

const EmployeeMultiSelect = ({ workers, selectedWorkers, onSelectChange, error }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const dropdownRef = useRef(null);

    // Debounce search term to improve performance
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Ensure workers is an array before filtering
    const safeWorkers = Array.isArray(workers) ? workers : [];
    
    const filteredAndSortedWorkers = useMemo(() => {
        // Ensure worker exists and has required properties
        const filtered = safeWorkers.filter(worker => {
            if (!worker) return false;
            const name = worker.name || '';
            const workerId = worker.workerId || '';
            const searchTermLower = debouncedSearchTerm.toLowerCase();
            
            // Enhanced search - check name, ID, and even partial matches
            return name.toLowerCase().includes(searchTermLower) || 
                   workerId.toLowerCase().includes(searchTermLower) ||
                   (worker.department && worker.department.toLowerCase().includes(searchTermLower));
        });
        
        // Sort the filtered results
        return filtered.sort((a, b) => {
            if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
            if (sortBy === 'workerId') return (a.workerId || '').localeCompare(b.workerId || '');
            return 0;
        });
    }, [safeWorkers, debouncedSearchTerm, sortBy]);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            // Safely map worker IDs, filtering out any undefined values
            const allWorkerIds = filteredAndSortedWorkers
                .map(w => w && w._id)
                .filter(Boolean);
            onSelectChange(allWorkerIds);
        } else {
            // Remove only the filtered workers from selection
            const filteredWorkerIds = new Set(
                filteredAndSortedWorkers
                    .map(w => w && w._id)
                    .filter(Boolean)
            );
            const remainingWorkers = selectedWorkers.filter(id => !filteredWorkerIds.has(id));
            onSelectChange(remainingWorkers);
        }
    };

    const handleIndividualSelect = (workerId) => {
        if (!workerId) return;
        
        if (selectedWorkers.includes(workerId)) {
            // Remove worker from selection
            onSelectChange(selectedWorkers.filter(id => id !== workerId));
        } else {
            // Add worker to selection
            onSelectChange([...selectedWorkers, workerId]);
        }
    };

    const handleRemoveTag = (workerId) => {
        if (!workerId) return;
        onSelectChange(selectedWorkers.filter(id => id !== workerId));
    };

    const clearAll = () => {
        onSelectChange([]);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            // Only close if click is outside the dropdown and not on the trigger button
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                // Additional check to ensure we're not clicking on form elements
                const formElements = ['INPUT', 'BUTTON', 'SELECT', 'TEXTAREA'];
                if (!formElements.includes(event.target.tagName) && 
                    !event.target.closest('.employee-multi-select-dropdown')) {
                    setIsOpen(false);
                }
            }
        };
        
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    // Safely map selected workers to avoid undefined values
    const selectedWorkerData = selectedWorkers
        .map(id => safeWorkers.find(w => w && w._id === id))
        .filter(Boolean);

    // Check if all filtered workers are selected
    const allFilteredWorkersSelected = filteredAndSortedWorkers.length > 0 && 
        filteredAndSortedWorkers.every(worker => worker && worker._id && selectedWorkers.includes(worker._id));

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-600">
                        Choose employees to generate questions for
                    </p>
                </div>
                {selectedWorkerData.length > 0 && (
                    <div className="bg-emerald-100 text-emerald-800 text-sm font-bold rounded-full px-3 py-1">
                        {selectedWorkerData.length} selected
                    </div>
                )}
            </div>

            {/* Selected Employees Preview */}
            {selectedWorkerData.length > 0 && (
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-emerald-800 flex items-center">
                            <UserCheck className="mr-2" size={18} />
                            Selected Employees
                        </h4>
                        <Button 
                            type="button" 
                            onClick={clearAll}
                            variant="tertiary"
                            size="sm"
                            className="text-emerald-600 hover:text-red-600 transition-colors text-xs font-medium"
                        >
                            Clear All
                        </Button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                        {selectedWorkerData.map(worker => (
                            <motion.span 
                                key={worker._id} 
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                whileHover={{ scale: 1.05 }}
                                className="inline-flex items-center bg-white text-emerald-800 text-sm font-medium px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-all shadow-sm border border-emerald-100"
                            >
                                <span className="truncate max-w-[120px]">{worker.name}</span>
                                <Button 
                                    type="button" 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        worker._id && handleRemoveTag(worker._id);
                                    }}
                                    variant="tertiary"
                                    size="xs"
                                    className="ml-2 text-emerald-600 hover:text-red-600 transition-colors"
                                >
                                    <X size={14} />
                                </Button>
                            </motion.span>
                        ))}
                    </div>
                </div>
            )}

            <div className="relative" ref={dropdownRef}>
                <div 
                    className={`p-4 border-2 rounded-xl cursor-pointer flex items-center justify-between transition-all duration-200 ${
                        error ? 'border-gray-300 bg-red-50' : 
                        isOpen ? 'border-emerald-500 bg-emerald-50' : 
                        'border-gray-300 bg-white hover:border-emerald-300'
                    }`} 
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div className="flex items-center">
                        <div className="p-2 bg-emerald-100 rounded-lg mr-3">
                            <Search className="text-emerald-600" size={20} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-800">Browse Employee List</h3>
                            <p className="text-sm text-gray-600">
                                {isOpen ? 'Select employees from the list' : 
                                 selectedWorkerData.length > 0 
                                    ? `Click to modify selection (${filteredAndSortedWorkers.length} available)` 
                                    : `Click to select from ${filteredAndSortedWorkers.length} employees`}
                            </p>
                        </div>
                    </div>
                    <ChevronDown size={20} className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-emerald-600' : 'text-gray-400'}`} />
                </div>
                
                <AnimatePresence>
                    {isOpen && (
                        <motion.div 
                            initial={{ opacity: 0, y: -10, height: 0 }}
                            animate={{ opacity: 1, y: 0, height: 'auto' }}
                            exit={{ opacity: 0, y: -10, height: 0 }}
                            className="absolute top-full left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-2 overflow-hidden employee-multi-select-dropdown"
                        >
                            {/* Search and Filter Controls */}
                            <div className="p-4 bg-gray-50 border-b">
                                <div className="space-y-3">
                                    {/* Search Input with Clear Button */}
                                    <div className="relative">
                                        <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        <input 
                                            type="text" 
                                            placeholder="Search by name, ID, or department..." 
                                            className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" 
                                            value={searchTerm} 
                                            onChange={(e) => setSearchTerm(e.target.value)} 
                                            onClick={(e) => e.stopPropagation()} 
                                        />
                                        {searchTerm && (
                                            <button 
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSearchTerm('');
                                                }}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                <X size={18} />
                                            </button>
                                        )}
                                    </div>
                                    
                                    {/* Filter and View Controls */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-center space-x-2">
                                            <Filter size={16} className="text-gray-500" />
                                            <select 
                                                value={sortBy} 
                                                onChange={(e) => setSortBy(e.target.value)} 
                                                className="text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white" 
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <option value="name">Sort by Name</option>
                                                <option value="workerId">Sort by ID</option>
                                            </select>
                                        </div>
                                        
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm text-gray-600">View:</span>
                                            <Button 
                                                type="button" 
                                                onClick={() => setViewMode('grid')}
                                                variant={viewMode === 'grid' ? 'primary' : 'tertiary'}
                                                size="sm"
                                                className={`p-2 ${viewMode === 'grid' ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-600'}`}
                                            >
                                                <Grid size={16} />
                                            </Button>
                                            <Button 
                                                type="button" 
                                                onClick={() => setViewMode('list')}
                                                variant={viewMode === 'list' ? 'primary' : 'tertiary'}
                                                size="sm"
                                                className={`p-2 ${viewMode === 'list' ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-600'}`}
                                            >
                                                <List size={16} />
                                            </Button>
                                            <div className="bg-emerald-100 text-emerald-800 text-xs font-medium px-2.5 py-1 rounded-full">
                                                {filteredAndSortedWorkers.length} found
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Select All Control */}
                            <div className="p-3 border-b bg-green-50">
                                <label className="flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={allFilteredWorkersSelected} 
                                        onChange={handleSelectAll} 
                                        className="form-checkbox h-5 w-5 text-blue-600 rounded border-2" 
                                    />
                                    <span className="ml-3 font-medium text-blue-800">
                                        Select All Filtered Employees
                                    </span>
                                    <span className="ml-2 text-blue-600 text-sm">
                                        ({filteredAndSortedWorkers.length})
                                    </span>
                                </label>
                            </div>
                            
                            {/* Employee List */}
                            <div className="max-h-80 overflow-y-auto">
                                {filteredAndSortedWorkers.length > 0 ? (
                                    viewMode === 'grid' ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
                                            {filteredAndSortedWorkers.map(worker => {
                                                const isSelected = worker._id && selectedWorkers.includes(worker._id);
                                                return (
                                                    <motion.div 
                                                        key={worker._id} 
                                                        whileHover={{ scale: 1.02 }}
                                                        className={`border rounded-lg p-3 cursor-pointer transition-all ${
                                                            isSelected 
                                                                ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100' 
                                                                : 'border-gray-200 hover:border-emerald-300'
                                                        }`}
                                                        onClick={() => worker._id && handleIndividualSelect(worker._id)}
                                                    >
                                                        <div className="flex items-start">
                                                            <input 
                                                                type="checkbox" 
                                                                checked={isSelected ? true : false}
                                                                readOnly
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    worker._id && handleIndividualSelect(worker._id);
                                                                }} 
                                                                className="form-checkbox h-5 w-5 text-emerald-600 rounded border-2 mt-0.5 cursor-pointer" 
                                                            />
                                                            <div className="ml-3 flex-1">
                                                                <div className="font-medium text-gray-900">{worker.name}</div>
                                                                <div className="text-sm text-gray-500 mt-1 flex flex-wrap gap-1">
                                                                    <span>ID: {worker.workerId || 'N/A'}</span>
                                                                    {worker.department && (
                                                                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                                                                            {worker.department}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                {worker.registrationType === 'self' && (
                                                                    <span className="inline-block mt-2 bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                                                                        Self-registered
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-100">
                                            {filteredAndSortedWorkers.map(worker => {
                                                const isSelected = worker._id && selectedWorkers.includes(worker._id);
                                                return (
                                                    <motion.div 
                                                        key={worker._id} 
                                                        whileHover={{ backgroundColor: 'rgba(240, 253, 244, 0.5)' }}
                                                        className={`p-3 cursor-pointer transition-colors ${
                                                            isSelected 
                                                                ? 'bg-emerald-50' 
                                                                : ''
                                                        }`}
                                                        onClick={() => worker._id && handleIndividualSelect(worker._id)}
                                                    >
                                                        <div className="flex items-center">
                                                            <input 
                                                                type="checkbox" 
                                                                checked={isSelected ? true : false}
                                                                readOnly
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    worker._id && handleIndividualSelect(worker._id);
                                                                }} 
                                                                className="form-checkbox h-5 w-5 text-emerald-600 rounded border-2 cursor-pointer" 
                                                            />
                                                            <div className="ml-3 flex-1">
                                                                <div className="flex items-center justify-between">
                                                                    <div>
                                                                        <div className="font-medium text-gray-900">{worker.name}</div>
                                                                        <div className="text-sm text-gray-500 flex flex-wrap gap-2 mt-1">
                                                                            <span>ID: {worker.workerId || 'N/A'}</span>
                                                                            {worker.department && (
                                                                                <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                                                                                    {worker.department}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center space-x-2">
                                                                        {worker.registrationType === 'self' && (
                                                                            <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                                                                                Self
                                                                            </span>
                                                                        )}
                                                                        {isSelected && (
                                                                            <CheckCircle className="text-emerald-500" size={20} />
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    )
                                ) : (
                                    <div className="p-8 text-center text-gray-500">
                                        <Users size={32} className="mx-auto mb-3 opacity-50" />
                                        <p className="text-lg font-medium">No employees found</p>
                                        <p className="text-sm mt-1">
                                            {debouncedSearchTerm 
                                                ? `No employees match "${debouncedSearchTerm}". Try a different search term.` 
                                                : 'No employees available.'}
                                        </p>
                                    </div>
                                )}
                            </div>
                            
                            {/* Footer */}
                            <div className="p-3 bg-gray-50 border-t text-center">
                                <button 
                                    type="button" 
                                    onClick={() => setIsOpen(false)}
                                    className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                                >
                                    Close Selection
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const IndividualEmployeeTopics = ({ workers, individualTopics, selectedWorkers, onUpdateTopics }) => {
    const [expandedEmployees, setExpandedEmployees] = useState(new Set());
    const [editingWorker, setEditingWorker] = useState(null);
    const [manualTopicInput, setManualTopicInput] = useState('');
    const [isListVisible, setIsListVisible] = useState(false);

    // Ensure workers is an array and selectedWorkers is an array
    const safeWorkers = Array.isArray(workers) ? workers : [];
    const safeSelectedWorkers = Array.isArray(selectedWorkers) ? selectedWorkers : [];

    const toggleEmployee = (workerId) => {
        if (!workerId) return;
        const newExpanded = new Set(expandedEmployees);
        if (newExpanded.has(workerId)) {
            newExpanded.delete(workerId);
        } else {
            newExpanded.add(workerId);
        }
        setExpandedEmployees(newExpanded);
    };

    const handleManualTopicSave = (workerId) => {
        if (!workerId) return;
        const topics = manualTopicInput.split(',').map(t => t.trim()).filter(Boolean);
        if ((topics && topics.length) > 0) {
            onUpdateTopics(workerId, topics);
            setEditingWorker(null);
            setManualTopicInput('');
        }
    };

    const employeesWithoutTopics = useMemo(() => {
        if (!individualTopics || !Array.isArray(safeSelectedWorkers)) return 0;
        return safeSelectedWorkers.filter(id => {
            // Ensure id is valid
            if (!id) return false;
            const topics = individualTopics[id];
            return !topics || !Array.isArray(topics) || (topics && topics.length === 0);
        }).length;
    }, [safeSelectedWorkers, individualTopics]);

    // Check if individualTopics is valid before rendering
    if (!individualTopics || typeof individualTopics !== 'object') return null;

    return (
        <div className="mt-4">
            <Button
                type="button"
                onClick={() => setIsListVisible(!isListVisible)}
                variant="tertiary"
                size="md"
                className="w-full flex items-center justify-between p-3 bg-gray-50/80 hover:bg-gray-100/80 rounded-xl border transition-all backdrop-blur-sm"
            >
                <div className="font-semibold text-gray-700 text-sm">
                    View/Edit Topics for {safeSelectedWorkers.length} Selected Employees
                    {employeesWithoutTopics > 0 && (
                        <span className="ml-2 text-xs text-orange-600">({employeesWithoutTopics} missing topics)</span>
                    )}
                </div>
                {isListVisible ? <ChevronUp className="text-gray-500" /> : <ChevronDown className="text-gray-500" />}
            </Button>
            <AnimatePresence>
            {isListVisible && (
                <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 space-y-3 overflow-hidden"
                >
                    {safeSelectedWorkers.map(workerId => {
                        // Ensure workerId is valid
                        if (!workerId) return null;
                        
                        const worker = safeWorkers.find(w => w && w._id === workerId);
                        const topics = (individualTopics[workerId] && Array.isArray(individualTopics[workerId])) 
                            ? individualTopics[workerId] 
                            : [];
                        const isExpanded = expandedEmployees.has(workerId);
                        const isEditing = editingWorker === workerId;

                        return (
                            <motion.div 
                                key={workerId} 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`border rounded-xl overflow-hidden ${(topics && topics.length === 0) ? 'border-orange-200' : 'border-gray-200'} backdrop-blur-sm`}
                            >
                                <div 
                                    role="button" 
                                    tabIndex={0} 
                                    onClick={() => toggleEmployee(workerId)} 
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            toggleEmployee(workerId);
                                        }
                                    }} 
                                    className={`w-full p-3 cursor-pointer ${(topics && topics.length === 0) ? 'bg-gradient-to-r from-orange-50/80 to-yellow-50/80 hover:from-orange-100/80' : 'bg-gradient-to-r from-emerald-50/80 to-green-50/80 hover:from-emerald-100/80'} transition-all duration-200 flex items-center justify-between`}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-8 h-8 ${(topics && topics.length === 0) ? 'bg-orange-200' : 'bg-emerald-200'} rounded-full flex items-center justify-center mr-2.5`}>
                                            <span className={`font-bold ${(topics && topics.length === 0) ? 'text-orange-800' : 'text-emerald-800'} text-xs`}>
                                                {worker?.name?.charAt(0)?.toUpperCase() || '?'}
                                            </span>
                                        </div>
                                        <div className="text-left">
                                            <div className="font-semibold text-gray-800 text-sm">{worker?.name || 'Unknown'}</div>
                                            <div className={`text-xs ${(topics && topics.length === 0) ? 'text-orange-600' : 'text-gray-600'}`}>
                                                {(topics && topics.length === 0) ? '⚠️ No topics - click to add' : `${(topics && topics.length) || 0} topic${(topics && topics.length !== 1) ? 's' : ''} found`}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-1.5">
                                        {(topics && topics.length === 0) && (
                                            <Button 
                                                type="button" 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingWorker(workerId);
                                                    setManualTopicInput('');
                                                }} 
                                                variant="primary" 
                                                size="xs" 
                                                curve="curve" 
                                                className="px-2 py-0.5 bg-orange-500 text-white rounded-md text-xs hover:bg-orange-600"
                                            >
                                                Add Topics
                                            </Button>
                                        )}
                                        <span className={`${(topics && topics.length === 0) ? 'bg-orange-200 text-orange-800' : 'bg-emerald-200 text-emerald-800'} px-1.5 py-0.5 rounded-full text-xs font-medium`}>
                                            {(topics && topics.length) || 0}
                                        </span>
                                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                    </div>
                                </div>
                                <AnimatePresence>
                                {isExpanded && (
                                    <motion.div 
                                        initial={{ height: 0 }}
                                        animate={{ height: 'auto' }}
                                        exit={{ height: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="p-3 bg-white/80 border-t backdrop-blur-sm">
                                            {isEditing ? (
                                                <div className="space-y-2">
                                                    <p className="text-xs text-gray-600">Add topics for {worker?.name || 'this employee'} (separate with commas):</p>
                                                    <textarea 
                                                        value={manualTopicInput} 
                                                        onChange={(e) => setManualTopicInput(e.target.value)} 
                                                        placeholder="e.g., JavaScript, React, Node.js" 
                                                        className="w-full p-2 border rounded-md h-16 resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 backdrop-blur-sm text-sm" 
                                                        onClick={(e) => e.stopPropagation()} 
                                                    />
                                                    <div className="flex justify-end space-x-1.5">
                                                        <Button 
                                                            type="button" 
                                                            onClick={() => setEditingWorker(null)} 
                                                            variant="tertiary" 
                                                            size="sm" 
                                                            curve="curve" 
                                                            className="px-2 py-0.5 text-gray-600 hover:bg-gray-100 rounded text-xs"
                                                        >
                                                            Cancel
                                                        </Button>
                                                        <Button 
                                                            type="button" 
                                                            onClick={() => handleManualTopicSave(workerId)} 
                                                            variant="primary" 
                                                            size="sm" 
                                                            curve="curve" 
                                                            className="px-2 py-0.5 bg-orange-500 text-white rounded hover:bg-orange-600 text-xs"
                                                        >
                                                            Save Topics
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (topics && topics.length) > 0 ? (
                                                <div className="flex flex-wrap gap-1.5">
                                                    {topics.map((topic, index) => (
                                                        <motion.span 
                                                            key={`${workerId}-${index}`} 
                                                            initial={{ opacity: 0, scale: 0.8 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            className="inline-flex items-center bg-green-100/80 text-green-800 text-xs font-medium px-2 py-1 rounded-full backdrop-blur-sm"
                                                        >
                                                            <BookOpen size={10} className="mr-1" />{topic}
                                                        </motion.span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="bg-orange-50/80 border border-orange-200 rounded-md p-2 backdrop-blur-sm">
                                                    <p className="text-orange-700 text-xs">No topics found. Click "Add Topics" to add manually.</p>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </motion.div>
            )}
            </AnimatePresence>
        </div>
    );
};

// --- Main Component ---
function GenerateQuestions() {
    const [topics, setTopics] = useState([]);
    const [currentTopic, setCurrentTopic] = useState('');
    const [workers, setWorkers] = useState([]);
    const [selectedWorkers, setSelectedWorkers] = useState([]);
    const [numQuestions, setNumQuestions] = useState(10);
    // Add separate quantities for each question type
    const [questionQuantities, setQuestionQuantities] = useState({
        mcq: 5,
        'fill-in-blank': 3,
        code: 2
    });
    const [timeDuration, setTimeDuration] = useState('60');
    const [totalTestDuration, setTotalTestDuration] = useState('10');
    // Add separate time durations for each question type
    const [timeDurations, setTimeDurations] = useState({
        mcq: 60,
        'fill-in-blank': 60,
        code: 120
    });
    const [difficulty, setDifficulty] = useState('Medium');
    const [questionType, setQuestionType] = useState('mcq'); // Kept for backward compatibility
    const [selectedQuestionTypes, setSelectedQuestionTypes] = useState(['mcq']); // New state for multiple question types
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [warning, setWarning] = useState('');
    const [loadingTopics, setLoadingTopics] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [individualTopics, setIndividualTopics] = useState({});
    const [topicMode, setTopicMode] = useState('common');
    const [jobId, setJobId] = useState(null);
    const [isPolling, setIsPolling] = useState(false);
    const [generationProgress, setGenerationProgress] = useState({
        isGenerating: false,
        percentage: 0,
        result: null
    });
     const [jobContext, setJobContext] = useState({ totalWorkers: 0, totalQuestions: 0 });
    const [showCodeBuilder, setShowCodeBuilder] = useState(false);
    const [useCustomQuantities, setUseCustomQuantities] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    
    useEffect(() => {
        setIsMounted(true);
        const fetchWorkers = async () => {
            setLoading(true);
            try {
                const res = await api.get('/workers');
                setWorkers(res.data);
            } catch (err) {
                setError('Failed to load employees.');
            } finally {
                setLoading(false);
            }
        };
        fetchWorkers();
    }, []);

    useEffect(() => {
        if (!jobId || !isPolling) return;

        let intervalId;

        const checkStatus = async () => {
            try {
                const res = await api.get(`/jobs/status/${jobId}`);
                if (!res.data) {
                    console.warn(`Job ${jobId} not found. Stopping polling.`);
                    setIsPolling(false);
                    clearInterval(intervalId);
                    return;
                }

                const { state, progress, reason, returnValue } = res.data;
                setGenerationProgress({ isGenerating: true, percentage: progress || 0, result: returnValue });

                if (state === 'completed' || state === 'failed') {
                    setIsPolling(false);
                    clearInterval(intervalId);
                    setJobId(null);
                    setGenerationProgress({ isGenerating: false, percentage: 100, result: returnValue });
                    
                    if (state === 'completed') {
                        const failedCount = returnValue?.failedWorkers?.length || 0;
                        if (failedCount > 0) {
                             const failedNames = returnValue.failedWorkers.map(fw => fw.workerName).join(', ');
                             setWarning(`Generation completed, but failed for: ${failedNames}.`);
                        } else {
                            setMessage('All questions generated successfully! Check the Question History page.');
                        }
                        setSelectedWorkers([]);
                        setTopics([]);
                        setIndividualTopics({});
                    } else {
                        setError(`Job failed: ${reason || 'An unknown error occurred.'}`);
                    }
                }
            } catch (err) {
                setError('Could not get job status. Please check the question history page manually.');
                setIsPolling(false);
                clearInterval(intervalId);
            }
        };

        checkStatus(); 
        intervalId = setInterval(checkStatus, 3000);

        return () => clearInterval(intervalId);
    }, [jobId, isPolling]);

    const handleQuestionTypeChange = (type) => {
        if (selectedQuestionTypes.includes(type)) {
            // If more than one type is selected, allow deselection
            if (selectedQuestionTypes.length > 1) {
                setSelectedQuestionTypes(selectedQuestionTypes.filter(t => t !== type));
            }
        } else {
            setSelectedQuestionTypes([...selectedQuestionTypes, type]);
        }
    };

    // Handle adding a new topic
    const handleAddTopic = () => {
        if (currentTopic.trim()) {
            const newTopics = currentTopic.split(',').map(t => t.trim()).filter(Boolean);
            setTopics(prev => [...new Set([...prev, ...newTopics])]);
            setCurrentTopic('');
        }
    };

    // Handle removing a topic
    const handleRemoveTopic = (topicToRemove) => setTopics(topics.filter(topic => topic !== topicToRemove));

    // Handle updating individual topics for workers
    const handleUpdateIndividualTopics = (workerId, newTopics) => {
        // Ensure workerId is valid
        if (!workerId) return;
        const processedTopics = [...new Set(newTopics.flatMap(t => t.split(',').map(s => s.trim()).filter(Boolean)))];
        setIndividualTopics(prev => ({ ...prev, [workerId]: processedTopics }));
        setMessage(`Topics updated for the selected employee.`);
    };

    // Handle loading individual topics for selected workers
    const handleLoadIndividualTopics = async () => {
        if (!selectedWorkers || selectedWorkers.length === 0) {
            setError('Please select at least one employee to load their topics.');
            return;
        }
        setLoadingTopics(true);
        setError(''); setMessage(''); setWarning('');
        try {
            const newIndividualTopics = {};
            const workersWithoutTopics = [];
            for (const workerId of selectedWorkers) {
                // Ensure workerId is valid before making API call
                if (!workerId) continue;
                
                const params = new URLSearchParams();
                if (startDate) params.append('startDate', startDate);
                if (endDate) params.append('endDate', endDate);
                try {
                    const res = await api.get(`/topics/weekly/${workerId}?${params.toString()}`);
                    newIndividualTopics[workerId] = (res.data?.length > 0) ? res.data : [];
                    if (res.data?.length === 0) workersWithoutTopics.push(workerId);
                } catch (err) {
                    newIndividualTopics[workerId] = [];
                    workersWithoutTopics.push(workerId);
                }
            }
            setIndividualTopics(newIndividualTopics);
            setTopicMode('individual');
            if (workersWithoutTopics.length > 0) {
                const workerNames = workersWithoutTopics.map(id => {
                    const worker = workers.find(w => w && w._id === id);
                    return worker ? worker.name : 'Unknown';
                }).join(', ');
                setWarning(<div><p className="font-semibold">{`${workersWithoutTopics.length} employee(s) have no topics:`}</p><p className="text-xs italic mb-1.5">{workerNames}</p><p className="text-xs">You can add topics for them manually below.</p></div>);
            } else {
                setMessage(`Loaded topics for ${selectedWorkers.length} employee(s).`);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load individual topics.');
        } finally {
            setLoadingTopics(false);
        }
    };

    // Handle quantity change for a specific question type
    const handleQuantityChange = (type, value) => {
        setQuestionQuantities(prev => ({
            ...prev,
            [type]: parseInt(value) || 0
        }));
    };

    // Handle time duration change for a specific question type
    const handleTimeDurationChange = (type, value) => {
        setTimeDurations(prev => ({
            ...prev,
            [type]: parseInt(value) || 60
        }));
    };

    // Handle worker selection change
    const handleSelectWorkersChange = (newSelectedWorkers) => {
        const safeNewSelectedWorkers = Array.isArray(newSelectedWorkers) ? newSelectedWorkers : [];
        setSelectedWorkers(safeNewSelectedWorkers);
        setIndividualTopics({});
        setMessage(''); 
        // Only clear error if we have selected workers
        if (safeNewSelectedWorkers.length > 0) {
            setError('');
        }
        setWarning('');
    };

    // Handle generate click with separate timing for each question type
    const handleGenerateClick = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setWarning('');
        
        // Validate that we have selected workers
        if (!selectedWorkers || selectedWorkers.length === 0) {
            setError('Please select at least one employee.');
            return;
        }
        
        let finalTopics = [...topics];
        if (topicMode === 'common' && currentTopic.trim()) {
            finalTopics.push(...currentTopic.split(',').map(t => t.trim()).filter(Boolean));
        }
        
        // Prepare form data with either custom quantities or equal distribution
        const formData = {
            workerIds: selectedWorkers,
            difficulty,
            timeDuration: parseInt(timeDuration),
            totalTestDuration: parseInt(totalTestDuration) * 60,
            topicMode,
            topic: [...new Set(finalTopics)].join(', '),
            individualTopics,
        };
        
        if (useCustomQuantities) {
            // Use custom quantities for each question type
            formData.questionTypeQuantities = {};
            let totalQuestions = 0;
            selectedQuestionTypes.forEach(type => {
                formData.questionTypeQuantities[type] = questionQuantities[type] || 0;
                totalQuestions += questionQuantities[type] || 0;
            });
        } else {
            // Use equal distribution as before
            formData.numQuestions = parseInt(numQuestions);
            formData.questionTypes = selectedQuestionTypes;
        }
        
        // Add separate time durations for each question type
        formData.questionTypeTimeDurations = timeDurations;
        
        setJobContext({
            totalWorkers: selectedWorkers.length,
            totalQuestions: selectedWorkers.length * (useCustomQuantities ? 
                Object.values(questionQuantities).reduce((sum, qty) => sum + qty, 0) : 
                parseInt(numQuestions))
        });

        try {
            const res = await api.post('/questions/generate', formData);
            if (res.data.jobId) {
                setJobId(res.data.jobId);
                setIsPolling(true);
                setGenerationProgress({ isGenerating: true, percentage: 0, result: null });
                setMessage('Question generation process has been started...');
                setTopics([]);
                setCurrentTopic('');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to start generation job.');
        }
    };

    const renderTopicSection = () => {
        if (topicMode === 'common') {
            return (
                <div className="space-y-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1.5 flex items-center"><BookOpen className="mr-1.5 text-gray-500" size={14} />Enter Common Topic(s)</label>
                    <div className="flex items-center space-x-2">
                        <div className="flex-1 relative"><input type="text" placeholder="e.g., JavaScript, Python (comma-separated)" value={currentTopic} onChange={(e) => setCurrentTopic(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTopic())} className="w-full pl-3 pr-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 backdrop-blur-sm text-sm" /></div>
                        <Button type="button" onClick={handleAddTopic} disabled={!currentTopic.trim()} variant="primary" size="md" curve="quad" className="disabled:opacity-50 flex items-center text-sm"><Plus size={16} className="mr-1.5" /> Add</Button>
                    </div>
                    {(topics && topics.length) > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 mt-3 backdrop-blur-sm"
                      >
                        <h4 className="font-semibold text-emerald-800 mb-2 text-sm">Added Topics ({(topics && topics.length) || 0})</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {topics.map((topic, index) => (
                            <motion.span 
                              key={index} 
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="inline-flex items-center bg-emerald-200/80 text-emerald-800 text-xs font-medium px-2 py-1 rounded-full backdrop-blur-sm"
                            >
                              <BookOpen size={10} className="mr-1.5" />
                              {topic}
                              <Button 
                                type="button" 
                                onClick={() => handleRemoveTopic(topic)}
                                variant="tertiary"
                                size="xs"
                                className="ml-1.5 text-emerald-600 hover:text-red-600 transition-colors"
                              >
                                <X size={12} />
                              </Button>
                            </motion.span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                </div>
            );
        }
        if (topicMode === 'individual') {
            return (
                <div className="space-y-3">
                    <div className="bg-green-50/80 border border-green-200 rounded-xl p-3 backdrop-blur-sm">
                        <h4 className="font-semibold text-blue-800 mb-2 flex items-center text-sm"><Calendar className="mr-1.5" size={16} />Load Topics from Database</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="block text-xs font-medium text-blue-700 mb-1">
                                Start Date
                                <input 
                                    type="date" 
                                    value={startDate} 
                                    onChange={e => setStartDate(e.target.value)} 
                                    className="w-full mt-1 p-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm text-sm" 
                                />
                            </label>
                            <label className="block text-xs font-medium text-blue-700 mb-1">
                                End Date
                                <input 
                                    type="date" 
                                    value={endDate} 
                                    onChange={e => setEndDate(e.target.value)} 
                                    className="w-full mt-1 p-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm text-sm" 
                                />
                            </label>
                        </div>
                        <Button 
                            type="button" 
                            onClick={handleLoadIndividualTopics} 
                            disabled={loadingTopics || selectedWorkers.length === 0} 
                            variant="primary" 
                            size="md" 
                            curve="quad" 
                            className="w-full mt-3 disabled:opacity-50 text-sm font-medium flex items-center justify-center"
                        >
                            {loadingTopics ? (
                                <><RefreshCw className="mr-2 animate-spin" size={16} /> Loading Topics...</>
                            ) : (
                                <><Download className="mr-2" size={16} /> Load Individual Topics</>
                            )}
                        </Button>
                    </div>
                    <IndividualEmployeeTopics 
                        workers={workers} 
                        individualTopics={individualTopics} 
                        selectedWorkers={selectedWorkers} 
                        onUpdateTopics={handleUpdateIndividualTopics} 
                    />
                </div>
            );
        }
        return null;
    };

    // Calculate total questions for preview
    const calculateTotalQuestions = () => {
        if (useCustomQuantities) {
            return selectedWorkers.length * Object.values(questionQuantities).reduce((sum, qty) => sum + qty, 0);
        }
        return selectedWorkers.length * parseInt(numQuestions);
    };

    // Preview configuration
    const renderPreview = () => {
        return (
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/90 backdrop-blur-xl border border-gray-200 rounded-xl p-4 shadow-lg"
            >
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-base font-bold text-gray-800">Configuration Preview</h3>
                    <Button 
                        type="button" 
                        onClick={() => setShowPreview(false)}
                        variant="tertiary"
                        size="sm"
                    >
                        <X size={14} />
                    </Button>
                </div>
                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Employees:</span>
                        <span className="font-medium">{selectedWorkers.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Question Types:</span>
                        <span className="font-medium">
                            {selectedQuestionTypes.map(type => 
                                type === 'mcq' ? 'MCQ' : 
                                type === 'fill-in-blank' ? 'Fill-in-Blank' : 
                                'Code'
                            ).join(', ')}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Questions:</span>
                        <span className="font-medium">{calculateTotalQuestions()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Difficulty:</span>
                        <span className="font-medium">{difficulty}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Topic Mode:</span>
                        <span className="font-medium capitalize">{topicMode}</span>
                    </div>
                    {topicMode === 'common' && (topics && topics.length) > 0 && (
                        <div>
                            <span className="text-gray-600 block mb-1 text-sm">Common Topics:</span>
                            <div className="flex flex-wrap gap-1">
                                {topics.map((topic, index) => (
                                    <span key={index} className="bg-emerald-100 text-emerald-800 text-xs px-1.5 py-0.5 rounded">
                                        {topic}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        );
    };

    if (loading) return <Loader />;

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
            {/* Animated background elements */}
            <div className={`absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-emerald-200/20 to-transparent rounded-full blur-2xl -translate-x-32 -translate-y-32 ${isMounted ? 'animate-float1' : ''}`}></div>
            <div className={`absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-green-200/20 to-transparent rounded-full blur-2xl translate-x-32 translate-y-32 ${isMounted ? 'animate-float2' : ''}`}></div>
            <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-r from-emerald-300/10 to-teal-300/10 rounded-full blur-2xl ${isMounted ? 'animate-pulse' : ''}`}></div>
            
            <div className="container mx-auto px-4 py-6 relative z-10">
                <ProgressIndicator progress={generationProgress} totalWorkers={jobContext.totalWorkers} totalQuestions={jobContext.totalQuestions}/>
                
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6"
                >
                    <h1 className="text-3xl font-bold text-gray-800 mb-2 bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                        AI Question Generator
                    </h1>
                    <p className="text-gray-600">
                        Create intelligent assessments for your employees with advanced AI
                    </p>
                </motion.div>

                {/* Alerts */}
                <AnimatePresence>
                  <Alert type="error" message={error} onClose={() => setError('')} />
                </AnimatePresence>
                <AnimatePresence>
                  {warning && <Alert type="warning" message={warning} onClose={() => setWarning('')} />}
                </AnimatePresence>
                <AnimatePresence>
                  {message && <Alert type="success" message={message} onClose={() => setMessage('')} />}
                </AnimatePresence>

                {showCodeBuilder ? (
                  <CodeQuestionBuilder 
                    selectedWorkers={selectedWorkers}
                    onAddQuestion={(question) => {
                      console.log('Code question added:', question);
                      setShowCodeBuilder(false);
                      setMessage('Code question added successfully for all selected employees!');
                    }}
                    onCancel={() => setShowCodeBuilder(false)}
                  />
                ) : (
                  <form onSubmit={handleGenerateClick} className="space-y-6">
                    {/* Target Section - Who and What */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Select Employees Card */}
                      <Card 
                          title="Select Employees" 
                          icon={UserCheck}
                      >
                          <EmployeeMultiSelect 
                              workers={workers} 
                              selectedWorkers={selectedWorkers} 
                              onSelectChange={handleSelectWorkersChange} 
                              error={!!(error && selectedWorkers.length === 0)} 
                          />
                      </Card>

                      {/* Select Question Types Card */}
                      <Card 
                          title="Question Types" 
                          icon={BookOpen}
                          subtitle="Choose the types of questions to generate"
                      >
                          <div className="grid grid-cols-1 gap-3">
                              <div className="flex items-center space-x-3">
                                  <input
                                      type="checkbox"
                                      id="mcq-type"
                                      checked={selectedQuestionTypes.includes('mcq')}
                                      onChange={() => handleQuestionTypeChange('mcq')}
                                      className="form-checkbox h-5 w-5 text-blue-600 rounded border-2"
                                  />
                                  <label htmlFor="mcq-type" className="flex-1 cursor-pointer">
                                      <div className="font-medium text-gray-800">Multiple Choice Questions</div>
                                      <div className="text-gray-600 text-sm">Traditional MCQ format with 4 options</div>
                                  </label>
                              </div>
                              
                              <div className="flex items-center space-x-3">
                                  <input
                                      type="checkbox"
                                      id="fill-in-blank-type"
                                      checked={selectedQuestionTypes.includes('fill-in-blank')}
                                      onChange={() => handleQuestionTypeChange('fill-in-blank')}
                                      className="form-checkbox h-5 w-5 text-green-600 rounded border-2"
                                  />
                                  <label htmlFor="fill-in-blank-type" className="flex-1 cursor-pointer">
                                      <div className="font-medium text-gray-800">Fill in the Blank</div>
                                      <div className="text-gray-600 text-sm">Text-based answers for recall testing</div>
                                  </label>
                              </div>
                              
                              <div className="flex items-center space-x-3">
                                  <input
                                      type="checkbox"
                                      id="code-type"
                                      checked={selectedQuestionTypes.includes('code')}
                                      onChange={() => handleQuestionTypeChange('code')}
                                      className="form-checkbox h-5 w-5 text-purple-600 rounded border-2"
                                  />
                                  <label htmlFor="code-type" className="flex-1 cursor-pointer">
                                      <div className="font-medium text-gray-800">Code Questions</div>
                                      <div className="text-gray-600 text-sm">Programming challenges with code editor</div>
                                  </label>
                              </div>
                          </div>
                          
                          <div className="mt-4 p-3 bg-emerald-50/80 rounded-md border border-emerald-200 backdrop-blur-sm">
                              <p className="text-emerald-800 text-sm">
                                  <strong>Selected Types:</strong> {
                                      selectedQuestionTypes.map(type => 
                                          type === 'mcq' ? 'Multiple Choice' : 
                                          type === 'fill-in-blank' ? 'Fill in the Blank' : 
                                          'Code Programming'
                                      ).join(', ')
                                  }
                              </p>
                          </div>

                          {/* Custom Quantities Section */}
                          <div className="mt-4 p-3 bg-gray-50/80 rounded-md border border-gray-200 backdrop-blur-sm">
                              <div className="flex items-center justify-between mb-3">
                                  <label className="flex items-center">
                                      <input
                                          type="checkbox"
                                          checked={useCustomQuantities}
                                          onChange={(e) => setUseCustomQuantities(e.target.checked)}
                                          className="form-checkbox h-4 w-4 text-blue-600 rounded border-2"
                                      />
                                      <span className="ml-2 font-medium text-gray-700 text-sm">Set custom quantities for each question type</span>
                                  </label>
                              </div>
                              
                              {useCustomQuantities && (
                                  <motion.div 
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      className="grid grid-cols-1 gap-3 mt-3"
                                  >
                                      {selectedQuestionTypes.includes('mcq') && (
                                          <div className="bg-green-50/80 p-3 rounded-md backdrop-blur-sm flex items-center justify-between">
                                              <label className="block text-sm font-medium text-blue-800">MCQ Questions:</label>
                                              <input
                                                  type="number"
                                                  min="0"
                                                  max="50"
                                                  value={questionQuantities.mcq}
                                                  onChange={(e) => handleQuantityChange('mcq', e.target.value)}
                                                  className="w-20 p-2 border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm text-sm"
                                              />
                                          </div>
                                      )}
                                      
                                      {selectedQuestionTypes.includes('fill-in-blank') && (
                                          <div className="bg-green-50/80 p-3 rounded-md backdrop-blur-sm flex items-center justify-between">
                                              <label className="block text-sm font-medium text-green-800">Fill-in-Blank Questions:</label>
                                              <input
                                                  type="number"
                                                  min="0"
                                                  max="50"
                                                  value={questionQuantities['fill-in-blank']}
                                                  onChange={(e) => handleQuantityChange('fill-in-blank', e.target.value)}
                                                  className="w-20 p-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500 backdrop-blur-sm text-sm"
                                              />
                                          </div>
                                      )}
                                      
                                      {selectedQuestionTypes.includes('code') && (
                                          <div className="bg-purple-50/80 p-3 rounded-md backdrop-blur-sm flex items-center justify-between">
                                              <label className="block text-sm font-medium text-purple-800">Code Questions:</label>
                                              <input
                                                  type="number"
                                                  min="0"
                                                  max="50"
                                                  value={questionQuantities.code}
                                                  onChange={(e) => handleQuantityChange('code', e.target.value)}
                                                  className="w-20 p-2 border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 backdrop-blur-sm text-sm"
                                              />
                                          </div>
                                      )}
                                  </motion.div>
                              )}
                          </div>
                      </Card>
                    </div>

                    {/* Content Section - Topics */}
                    <Card 
                        title="Configure Topics" 
                        icon={BookOpen}
                        subtitle="Set topics for question generation"
                    >
                        <div className="space-y-5">
                            <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
                                <button
                                    type="button"
                                    onClick={() => setTopicMode('common')}
                                    className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                                        topicMode === 'common'
                                            ? 'border-emerald-500 bg-emerald-50/80'
                                            : 'border-gray-200 hover:border-emerald-300'
                                    }`}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${
                                            topicMode === 'common' ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'
                                        }`}>
                                            {topicMode === 'common' && <div className="w-2 h-2 rounded-full bg-white"></div>}
                                        </div>
                                        <div className="text-left">
                                            <h3 className="font-bold text-gray-800">Common Topics</h3>
                                            <p className="text-gray-600 text-sm mt-1">Same topics for all employees</p>
                                        </div>
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTopicMode('individual')}
                                    className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                                        topicMode === 'individual'
                                            ? 'border-emerald-500 bg-emerald-50/80'
                                            : 'border-gray-200 hover:border-emerald-300'
                                    }`}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${
                                            topicMode === 'individual' ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'
                                        }`}>
                                            {topicMode === 'individual' && <div className="w-2 h-2 rounded-full bg-white"></div>}
                                        </div>
                                        <div className="text-left">
                                            <h3 className="font-bold text-gray-800">Individual Topics</h3>
                                            <p className="text-gray-600 text-sm mt-1">Different topics per employee</p>
                                        </div>
                                    </div>
                                </button>
                            </div>
                            
                            {renderTopicSection()}
                        </div>
                    </Card>

                    {/* Settings Section - Difficulty and Timing */}
                    <Card 
                        title="Settings" 
                        icon={Settings}
                        subtitle="Configure difficulty level and time settings"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                    <BarChart3 className="mr-2 text-gray-500" size={16} /> Difficulty Level
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['Easy', 'Medium', 'Hard'].map((level) => (
                                        <button
                                            key={level}
                                            type="button"
                                            onClick={() => setDifficulty(level)}
                                            className={`p-3 rounded-lg border-2 transition-all ${
                                                difficulty === level
                                                    ? 'border-emerald-500 bg-emerald-50/80'
                                                    : 'border-gray-200 hover:border-emerald-300'
                                            }`}
                                        >
                                            <span className="font-medium text-gray-800">{level}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                    <Clock className="mr-2 text-gray-500" size={16} /> Time Per Question (seconds)
                                </label>
                                <input
                                    type="number"
                                    min="10"
                                    max="300"
                                    value={timeDuration}
                                    onChange={(e) => setTimeDuration(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 backdrop-blur-sm"
                                />
                            </div>
                            
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                    <Clock className="mr-2 text-gray-500" size={16} /> Total Test Duration (minutes)
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="180"
                                    value={totalTestDuration}
                                    onChange={(e) => setTotalTestDuration(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 backdrop-blur-sm"
                                />
                            </div>
                            
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                    <Hash className="mr-2 text-gray-500" size={16} /> Number of Questions
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="50"
                                    value={numQuestions}
                                    onChange={(e) => setNumQuestions(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 backdrop-blur-sm"
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Generate Button */}
                    <div className="flex justify-center pt-4">
                        <Button 
                            type="submit" 
                            disabled={loading || isPolling || selectedWorkers.length === 0} 
                            variant="primary"
                            size="lg"
                            curve="quad"
                            className="disabled:opacity-50 flex items-center px-8 py-4 text-lg"
                        >
                            {isPolling ? (
                                <><RefreshCw className="animate-spin mr-3" size={20} /> Generating Questions...</>
                            ) : (
                                <><Play className="mr-3" size={20} /> Generate AI Questions</>
                            )}
                        </Button>
                    </div>
                  </form>
                )}
            </div>
        </div>
    );
}

export default GenerateQuestions;