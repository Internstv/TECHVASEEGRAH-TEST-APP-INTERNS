// frontend/src/pages/worker/WorkerTestPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaTimesCircle, FaClock, FaExclamationTriangle, FaPlay, FaArrowLeft, FaArrowRight, FaLock, FaExpand } from 'react-icons/fa';
import QuestionDisplay from '../../components/worker/QuestionDisplay';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth.jsx';
import useTestSession from '../../hooks/useTestSession';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';

// FIX: Moved the long, problematic base64 string into a variable to prevent syntax errors.
const logoBase64 ="data:image/jpeg;base64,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"

// Modern UI structure for Daily Test Platform
function WorkerTestPage() {
  const navigate = useNavigate();

  const {
    questions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    questionStartTime,
    setQuestionStartTime,
    durationPerQuestion,
    totalTestDuration,
    testStartTime,
    testAttemptId,
    updateTestProgress,
    isLoading,
    error,
    testStatus,
    setTestStatus,
    setIsLoading,
    setError,
    loadTestSession
  } = useTestSession(useParams().workerId);

  // --- STATE DECLARATIONS ---
  const [selectedOption, setSelectedOption] = useState(null);
  const [fillInBlankAnswer, setFillInBlankAnswer] = useState('');
  const [codeAnswer, setCodeAnswer] = useState(''); // New state for code answers
  const [answers, setAnswers] = useState([]);
  const [localTimeLeft, setLocalTimeLeft] = useState(null);
  const [totalTimeLeft, setTotalTimeLeft] = useState(null);
  const [testScore, setTestScore] = useState(null);
  const [testTotalQuestions, setTestTotalQuestions] = useState(null);
  const [showFinalScoreScreen, setShowFinalScoreScreen] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [isTestActive, setIsTestActive] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [gracefulExit, setGracefulExit] = useState(false);
  const [codeOutput, setCodeOutput] = useState(''); // For code execution output
  const [isRunningCode, setIsRunningCode] = useState(false); // For code execution status
  const [selectedLanguage, setSelectedLanguage] = useState('javascript'); // For code language selection
  const [completedSections, setCompletedSections] = useState(new Set()); // Track completed sections
  const [lockedSections, setLockedSections] = useState(new Set()); // Track locked sections (admin setting)
  const [testCaseResults, setTestCaseResults] = useState([]); // For coding test case results
  
  // --- REFS ---
  const handleSubmitTestRef = useRef();
  const handleRecordAnswerAndAdvanceRef = useRef();
  const questionsRef = useRef(questions);
  const currentQuestionIndexRef = useRef(currentQuestionIndex);
  const selectedOptionRef = useRef(selectedOption);
  const fillInBlankAnswerRef = useRef(fillInBlankAnswer);
  const codeAnswerRef = useRef(codeAnswer); // New ref for code answers
  const answersRef = useRef(answers);
  const timeUpRef = useRef(timeUp);
  const warningCountRef = useRef(warningCount);

  // --- DERIVED VARIABLES ---
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestionsCount = questions.length;
  const questionNumberDisplay = currentQuestionIndex + 1;
  const timerDanger = localTimeLeft <= 10;
  const hasAnsweredCurrentQuestion = selectedOption !== null || fillInBlankAnswer !== '' || codeAnswer !== '';
  const isTimerActive = localTimeLeft > 0;

  // Group questions by type for section navigation
  const mcqQuestions = questions.filter(q => q.questionType === 'mcq');
  const fillInBlankQuestions = questions.filter(q => q.questionType === 'fill-in-blank');
  const codeQuestions = questions.filter(q => q.questionType === 'code');
  
  // Get current section
  const getCurrentSection = () => {
    if (!currentQuestion) return null;
    if (currentQuestion.questionType === 'mcq') return 'mcq';
    if (currentQuestion.questionType === 'fill-in-blank') return 'fill-in-blank';
    if (currentQuestion.questionType === 'code') return 'code';
    return null;
  };
  
  const currentSection = getCurrentSection();

  // --- HOOKS & LOGIC ---
  useEffect(() => { questionsRef.current = questions; }, [questions]);
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);
  useEffect(() => { selectedOptionRef.current = selectedOption; }, [selectedOption]);
  useEffect(() => { fillInBlankAnswerRef.current = fillInBlankAnswer; }, [fillInBlankAnswer]);
  useEffect(() => { codeAnswerRef.current = codeAnswer; }, [codeAnswer]); // New effect for code answers
  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { timeUpRef.current = timeUp; }, [timeUp]);
  useEffect(() => { warningCountRef.current = warningCount; }, [warningCount]);

  const handleSubmitTest = useCallback(async () => {
    if (showFinalScoreScreen) return;
    if (!testAttemptId) {
      console.error('No testAttemptId');
      setError('Test session error. Please refresh the page.');
      return;
    }

    const finalAnswers = [...answersRef.current];
    const currQ = questionsRef.current[currentQuestionIndexRef.current];
    
    // Record the current answer if not already recorded
    if (currQ && !finalAnswers.some(a => String(a.questionId) === String(currQ._id))) {
      // Handle different question types
      const isFillInBlank = currQ.questionType === 'fill-in-blank';
      const isCodeQuestion = currQ.questionType === 'code';
      
      let isCorrect = false;
      let testCaseResultsForAnswer = [];
      let qualityScore = 0;
      
      if (isFillInBlank) {
        isCorrect = fillInBlankAnswerRef.current && 
          currQ.correctAnswer && 
          fillInBlankAnswerRef.current.trim().toLowerCase() === currQ.correctAnswer.trim().toLowerCase();
      } else if (isCodeQuestion) {
        // For code questions, we'll store the code answer but not evaluate correctness here
        // In a real implementation, this would be evaluated by a code execution service
        isCorrect = false; // Code questions will be evaluated separately
        testCaseResultsForAnswer = [...testCaseResults];
        // Calculate quality score based on test case pass rate
        if (testCaseResultsForAnswer.length > 0) {
          const passedTests = testCaseResultsForAnswer.filter(t => t.passed).length;
          qualityScore = Math.round((passedTests / testCaseResultsForAnswer.length) * 100);
        }
      } else {
        isCorrect = selectedOptionRef.current === currQ.correctOption;
      }
        
      finalAnswers.push({
        questionId: currQ._id,
        selectedOption: isFillInBlank || isCodeQuestion ? null : selectedOptionRef.current,
        fillInBlankAnswer: isFillInBlank ? fillInBlankAnswerRef.current : null,
        codeAnswer: isCodeQuestion ? codeAnswerRef.current : null, // Store code answer
        isCorrect: !!isCorrect, // Ensure boolean value
        questionType: currQ.questionType,
        testCaseResults: testCaseResultsForAnswer,
        qualityScore: qualityScore
      });
    }

    setIsLoading(true);
    
    try {
      // Set the flag to indicate an intentional exit from fullscreen
      if (document.fullscreenElement) {
        setGracefulExit(true); 
        await document.exitFullscreen();
      }
      
      const { data } = await api.post(`/tests/submit/${testAttemptId}`, { answers: finalAnswers });
      
      setTestScore(data.score);
      setTestTotalQuestions(data.totalQuestions);
      setShowFinalScoreScreen(true);
      setIsTestActive(false);
      setIsLoading(false);

      // Redirect to scoreboard after a delay
      setTimeout(() => {
        setTestStatus('completed');
        navigate('/scoreboard');
      }, 5000); 

    } catch (err) {
      console.error('Failed to submit test:', err);
      setError(err.response?.data?.message || 'Failed to submit test. Please try again.');
      setTestStatus('error');
      setIsLoading(false);
    }
  }, [testAttemptId, navigate, setIsLoading, setError, setTestStatus, showFinalScoreScreen]);

  useEffect(() => { handleSubmitTestRef.current = handleSubmitTest; }, [handleSubmitTest]);

  const handleRecordAnswerAndAdvance = useCallback((selectedOpt) => {
    const idx = currentQuestionIndexRef.current;
    const qs = questionsRef.current;
    
    if (qs[idx]) {
      // Handle different question types
      const isFillInBlank = qs[idx].questionType === 'fill-in-blank';
      const isCodeQuestion = qs[idx].questionType === 'code';
      
      let isCorrect = false;
      if (isFillInBlank) {
        isCorrect = fillInBlankAnswerRef.current && 
          qs[idx].correctAnswer && 
          fillInBlankAnswerRef.current.trim().toLowerCase() === qs[idx].correctAnswer.trim().toLowerCase();
      } else if (isCodeQuestion) {
        // For code questions, we'll store the code answer but not evaluate correctness here
        isCorrect = false; // Code questions will be evaluated separately
      } else {
        isCorrect = selectedOpt === qs[idx].correctOption;
      }
      
      setAnswers(prev => {
        if (prev.some(a => String(a.questionId) === String(qs[idx]._id))) return prev;
        return [...prev, { 
          questionId: qs[idx]._id, 
          selectedOption: isFillInBlank || isCodeQuestion ? null : selectedOpt,
          fillInBlankAnswer: isFillInBlank ? fillInBlankAnswerRef.current : null,
          codeAnswer: isCodeQuestion ? codeAnswerRef.current : null, // Store code answer
          isCorrect: !!isCorrect // Ensure boolean value
        }];
      });
    }

    // Check if this is the last question
    if (idx >= qs.length - 1) {
      handleSubmitTestRef.current();
    } else {
      // Move to next question
      const next = idx + 1;
      setCurrentQuestionIndex(next);
      // Use the specific time duration for the next question (works for all question types)
      const nextQuestionDuration = qs[next]?.timeDuration || durationPerQuestion;
      setLocalTimeLeft(nextQuestionDuration);
      const newStart = new Date();
      setQuestionStartTime(newStart);
      updateTestProgress(next, newStart);
      setSelectedOption(null);
      setFillInBlankAnswer(''); // Reset fill-in-blank answer
      setCodeAnswer(''); // Reset code answer
      setTimeUp(false);
    }
  }, [durationPerQuestion, updateTestProgress, setCurrentQuestionIndex, setQuestionStartTime]);
  
  useEffect(() => { handleRecordAnswerAndAdvanceRef.current = handleRecordAnswerAndAdvance; }, [handleRecordAnswerAndAdvance]);

  const handleOptionSelectedAndAdvance = useCallback((optIndex) => {
    setSelectedOption(optIndex);
    setTimeUp(false);
    // For MCQ, we want immediate feedback, so we don't advance automatically
    // The user can click a "Next" button to advance
  }, []);
  
  // Handle fill-in-blank answer changes
  const handleFillInBlankChange = useCallback((answer) => {
    setFillInBlankAnswer(answer);
  }, []);

  // Handle code answer changes
  const handleCodeChange = useCallback((code) => {
    setCodeAnswer(code);
  }, []);

  // Handle code execution
  const handleRunCode = useCallback(async () => {
    if (!currentQuestion || currentQuestion.questionType !== 'code') return;
    
    setIsRunningCode(true);
    setCodeOutput('Running code...');
    setTestCaseResults([]);
    
    try {
      // Call backend API to execute code
      const response = await api.post('/code/execute', {
        code: codeAnswer || currentQuestion.codeSnippet || '',
        language: selectedLanguage,
        testCases: currentQuestion.testCases || []
      });
      
      if (response.data.success) {
        setCodeOutput(response.data.output);
        
        // Display test results if available
        if (response.data.testResults && response.data.testResults.length > 0) {
          setTestCaseResults(response.data.testResults);
        }
        
        // Display pass rate if available
        if (response.data.passRate !== undefined) {
          setCodeOutput(prev => `${prev}\n\nPass Rate: ${response.data.passRate.toFixed(2)}%`);
        }
      } else {
        setCodeOutput(`Error: ${response.data.error || 'Code execution failed'}`);
      }
      setIsRunningCode(false);
    } catch (error) {
      setCodeOutput(`Error: ${error.message}`);
      setIsRunningCode(false);
    }
  }, [currentQuestion, codeAnswer, selectedLanguage]);

  // Timer effects
  useEffect(() => {
    if (isTestActive) {
      if (questionStartTime && durationPerQuestion !== null && questions.length > 0) {
        const elapsed = Math.floor((Date.now() - new Date(questionStartTime).getTime()) / 1000);
        // Use the specific time duration for the current question (works for all question types)
        const currentQuestionDuration = currentQuestion?.timeDuration || durationPerQuestion;
        const rem = currentQuestionDuration - elapsed;
        if (rem <= 0) {
          if(!timeUpRef.current) {
            setTimeUp(true);
            handleRecordAnswerAndAdvanceRef.current(null);
          }
        } else setLocalTimeLeft(rem);
      }
      if (testStartTime && totalTestDuration !== null) {
        const totalElapsed = Math.floor((Date.now() - new Date(testStartTime).getTime()) / 1000);
        const totalRem = totalTestDuration - totalElapsed;
        if (totalRem <= 0) handleSubmitTestRef.current();
        else setTotalTimeLeft(totalRem);
      }
    }
  }, [isTestActive, questionStartTime, durationPerQuestion, questions, currentQuestionIndex, testStartTime, totalTestDuration, currentQuestion]);
  
  useEffect(() => {
    let timer;
    if (localTimeLeft > 0 && isTestActive) {
      timer = setInterval(() => setLocalTimeLeft(prev => (prev - 1)), 1000);
    } else if (localTimeLeft === 0 && isTestActive && !timeUpRef.current) {
        setTimeUp(true);
        handleRecordAnswerAndAdvanceRef.current(null);
    }
    return () => clearInterval(timer);
  }, [localTimeLeft, isTestActive]);
  
  useEffect(() => {
    let totalTimer;
    if (totalTimeLeft > 0 && isTestActive) {
      totalTimer = setInterval(() => setTotalTimeLeft(prev => (prev - 1)), 1000);
    } else if (totalTimeLeft === 0 && isTestActive) {
        handleSubmitTestRef.current();
    }
    return () => clearInterval(totalTimer);
  }, [totalTimeLeft, isTestActive]);

  const handleStartTest = () => {
    document.documentElement.requestFullscreen().then(() => {
      setIsTestActive(true);
      // Initialize the first question timer
      if (questions.length > 0) {
        const firstQuestionDuration = questions[0]?.timeDuration || durationPerQuestion;
        setLocalTimeLeft(firstQuestionDuration);
        setQuestionStartTime(new Date());
      }
    }).catch(err => {
      alert(`Error enabling full-screen mode: ${err.message}. Please allow fullscreen access to start the test.`);
    });
  };

  const handleNextQuestion = () => {
    handleRecordAnswerAndAdvanceRef.current(selectedOption);
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      const prev = currentQuestionIndex - 1;
      setCurrentQuestionIndex(prev);
      // Use the specific time duration for the previous question (works for all question types)
      const prevQuestionDuration = questions[prev]?.timeDuration || durationPerQuestion;
      setLocalTimeLeft(prevQuestionDuration);
      const newStart = new Date();
      setQuestionStartTime(newStart);
      updateTestProgress(prev, newStart);
      setTimeUp(false);
    }
  };

  // Handle section navigation
  const handleSectionNavigation = (sectionType) => {
    // Find the first question of the requested section
    const sectionQuestions = questions.filter(q => q.questionType === sectionType);
    if (sectionQuestions.length > 0) {
      const firstQuestionIndex = questions.findIndex(q => q._id === sectionQuestions[0]._id);
      if (firstQuestionIndex !== -1) {
        setCurrentQuestionIndex(firstQuestionIndex);
        // Use the specific time duration for the question (works for all question types)
        const questionDuration = questions[firstQuestionIndex]?.timeDuration || durationPerQuestion;
        setLocalTimeLeft(questionDuration);
        const newStart = new Date();
        setQuestionStartTime(newStart);
        updateTestProgress(firstQuestionIndex, newStart);
        setTimeUp(false);
        setSelectedOption(null);
        setFillInBlankAnswer('');
        setCodeAnswer('');
      }
    }
  };

  // Check if section is completed
  const isSectionCompleted = (sectionType) => {
    return completedSections.has(sectionType);
  };

  // Check if section is locked
  const isSectionLocked = (sectionType) => {
    return lockedSections.has(sectionType);
  };

  useEffect(() => {
    const handleFocusLoss = () => {
        if (warningCountRef.current < 2) {
            setWarningCount(prev => prev + 1);
        } else {
            handleSubmitTestRef.current();
        }
    }
    
    const handleVisibilityChange = () => {
      if (isTestActive && document.hidden) {
        setIsTestActive(false);
        handleFocusLoss();
      }
    };
    const handleFullscreenChange = () => {
      // Only call handleFocusLoss if the exit wasn't intentional
      if (!document.fullscreenElement && isTestActive && !gracefulExit) { 
        setIsTestActive(false);
        handleFocusLoss();
      }
      // Reset the flag immediately after the check
      setGracefulExit(false); 
    };
    const handleContextMenu = (e) => e.preventDefault();
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey && ['c', 'x', 'v'].includes(e.key.toLowerCase())) {
          e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [isTestActive, gracefulExit]); // Add gracefulExit to the dependency array

  // --- RENDER LOGIC ---
  if (isLoading) return <Loader />;
  if (error) return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-gradient-to-br from-green-200/30 to-transparent rounded-full blur-3xl -translate-x-48 -translate-y-48 animate-float1"></div>
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] bg-gradient-to-tl from-teal-200/30 to-transparent rounded-full blur-3xl translate-x-48 translate-y-48 animate-float2"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] bg-gradient-to-r from-green-300/20 to-emerald-300/20 rounded-full blur-3xl animate-pulse"></div>
        
        <div className="w-full max-w-2xl bg-white/95 backdrop-blur-2xl text-center p-10 rounded-3xl shadow-2xl border border-white/70 animate-pop transform transition-all duration-500 hover:shadow-3xl">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl text-white mb-8 shadow-xl transform rotate-6 hover:rotate-0 transition-all duration-300">
                <FaExclamationTriangle className="text-4xl" />
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-6">Error Occurred</h2>
            <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-3xl p-8 mb-8 border-2 border-red-200 shadow-lg">
                <p className="text-red-700 font-bold text-lg mb-6">{error}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Button 
                    onClick={loadTestSession}
                    variant="primary"
                    size="xl"
                    className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl hover:shadow-xl font-bold text-lg transform hover:scale-105 transition-all duration-300"
                >
                    <span className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Retry
                    </span>
                </Button>
                <Button 
                    onClick={() => document.documentElement.requestFullscreen()}
                    variant="secondary"
                    size="xl"
                    className="px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-2xl hover:shadow-xl font-bold text-lg flex items-center justify-center transform hover:scale-105 transition-all duration-300"
                >
                    <FaExpand className="mr-3 text-xl" /> Enter Fullscreen
                </Button>
            </div>
        </div>
    </div>
  );
  if (!isLoading && (testStatus === 'no-test' || questions.length === 0)) return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-gradient-to-br from-green-200/30 to-transparent rounded-full blur-3xl -translate-x-48 -translate-y-48 animate-float1"></div>
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] bg-gradient-to-tl from-teal-200/30 to-transparent rounded-full blur-3xl translate-x-48 translate-y-48 animate-float2"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] bg-gradient-to-r from-green-300/20 to-emerald-300/20 rounded-full blur-3xl animate-pulse"></div>
        
        <div className="w-full max-w-2xl bg-white/95 backdrop-blur-2xl text-center p-10 rounded-3xl shadow-2xl border border-white/70 animate-pop transform transition-all duration-500 hover:shadow-3xl">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl text-white mb-8 shadow-xl transform rotate-6 hover:rotate-0 transition-all duration-300">
                <FaExclamationTriangle className="text-4xl" />
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-6">No Test Available</h2>
            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-3xl p-8 mb-8 border-2 border-amber-200 shadow-lg">
                <p className="text-amber-700 font-bold text-lg mb-6">No test is available for you at this moment.</p>
            </div>
            <Button 
                onClick={loadTestSession}
                variant="primary"
                size="xl"
                className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl hover:shadow-xl font-bold text-lg w-full max-w-md mx-auto transform hover:scale-105 transition-all duration-300"
            >
                <span className="flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                </span>
            </Button>
        </div>
    </div>
  );
  
  if (showFinalScoreScreen) {
    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-gradient-to-br from-green-200/30 to-transparent rounded-full blur-3xl -translate-x-48 -translate-y-48 animate-float1"></div>
            <div className="absolute bottom-0 right-0 w-[350px] h-[350px] bg-gradient-to-tl from-teal-200/30 to-transparent rounded-full blur-3xl translate-x-48 translate-y-48 animate-float2"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] bg-gradient-to-r from-green-300/20 to-emerald-300/20 rounded-full blur-3xl animate-pulse"></div>
            
            <div className="w-full max-w-2xl bg-white/95 backdrop-blur-2xl text-center p-12 rounded-3xl shadow-2xl border border-white/70 animate-pop transform transition-all duration-500 hover:shadow-3xl">
                <div className="inline-flex items-center justify-center w-28 h-28 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl text-white mb-8 shadow-xl transform rotate-12 hover:rotate-0 transition-all duration-500">
                    <FaCheckCircle className="text-5xl" />
                </div>
                <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-6">Test Submitted Successfully!</h2>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl p-8 mb-8 border-2 border-green-200 shadow-lg">
                    <p className="text-xl text-gray-700 mb-6 font-bold">Your Final Score</p>
                    <div className="text-6xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-6">
                        {testScore} <span className="text-3xl text-gray-500 font-medium">/ {testTotalQuestions}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 mb-6 shadow-inner">
                        <div 
                            className="bg-gradient-to-r from-green-500 to-emerald-500 h-4 rounded-full shadow-lg" 
                            style={{ width: `${(testScore / testTotalQuestions) * 100}%` }}
                        ></div>
                    </div>
                    <div className="text-2xl font-bold text-gray-800 mb-2">
                        {Math.round((testScore / testTotalQuestions) * 100)}% Correct
                    </div>
                    <div className="mt-4">
                        <span className={`px-6 py-3 rounded-full text-lg font-bold ${
                          (testScore / testTotalQuestions) >= 0.8 
                            ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
                            : (testScore / testTotalQuestions) >= 0.6 
                              ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' 
                              : 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                        }`}>
                          {Math.round((testScore / testTotalQuestions) * 100) >= 80 ? 'Excellent Work!' : 
                           Math.round((testScore / testTotalQuestions) * 100) >= 60 ? 'Good Effort!' : 'Keep Practicing!'}
                        </span>
                    </div>
                </div>
                <p className="text-gray-700 text-xl mb-8 font-medium">Thank you for your effort! 🎉</p>
                <div className="bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-300 rounded-3xl p-6 mb-8 shadow-lg">
                    <p className="text-green-800 font-bold flex items-center justify-center text-lg">
                        <FaClock className="mr-3 text-xl" /> Redirecting to scoreboard in a moment...
                    </p>
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="test-container w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 px-4 py-8 relative overflow-hidden">
      {/* Enhanced animated background elements */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-green-300/20 to-transparent rounded-full blur-3xl -translate-x-64 -translate-y-64 animate-float1"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-gradient-to-tl from-teal-300/20 to-transparent rounded-full blur-3xl translate-x-64 translate-y-64 animate-float2"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-r from-emerald-400/15 to-green-400/15 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute top-1/4 right-1/4 w-[200px] h-[200px] bg-gradient-to-r from-emerald-400/15 to-teal-400/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
      <div className="absolute bottom-1/4 left-1/4 w-[150px] h-[150px] bg-gradient-to-r from-green-400/15 to-emerald-400/15 rounded-full blur-3xl animate-pulse delay-1500"></div>
      {/* Animated background elements */}
      <div className="absolute top-0 left-0 w-[300px] h-[300px] bg-gradient-to-br from-green-300/10 to-transparent rounded-full blur-2xl -translate-x-48 -translate-y-48 animate-float1"></div>
      <div className="absolute bottom-0 right-0 w-[250px] h-[250px] bg-gradient-to-tl from-teal-300/10 to-transparent rounded-full blur-2xl translate-x-48 translate-y-48 animate-float2"></div>
      
      {!isTestActive ? (
        <div className="w-full max-w-2xl bg-white/90 backdrop-blur-xl text-center p-6 rounded-2xl shadow-xl border border-white/60">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl text-white mb-4 shadow-lg">
            <FaExclamationTriangle className="text-2xl" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-4">
            {warningCount > 0 ? "Test Paused" : "Test is Ready"}
          </h2>
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 mb-4 border border-green-200 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center justify-center">
              <span className="bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full mr-2">NEW</span>
              Test Structure
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white p-4 rounded-xl border border-green-300 shadow-sm">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                  <span className="text-white font-bold text-base">MCQ</span>
                </div>
                <h4 className="font-bold text-gray-800 mb-1 text-sm">Multiple Choice</h4>
                <p className="text-xs text-gray-600">{mcqQuestions.length} Questions</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-amber-300 shadow-sm">
                <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                  <span className="text-white font-bold text-base">FIB</span>
                </div>
                <h4 className="font-bold text-gray-800 mb-1 text-sm">Fill in Blanks</h4>
                <p className="text-xs text-gray-600">{fillInBlankQuestions.length} Questions</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-purple-300 shadow-sm">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                  <span className="text-white font-bold text-base">COD</span>
                </div>
                <h4 className="font-bold text-gray-800 mb-1 text-sm">Coding</h4>
                <p className="text-xs text-gray-600">{codeQuestions.length} Questions</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-2xl p-4 mb-4 shadow-sm">
            <h3 className="font-bold text-amber-800 mb-3 flex items-center justify-center text-base">
              <FaExclamationTriangle className="mr-2" /> Important Instructions
            </h3>
            <ul className="text-left text-amber-700 space-y-2 text-sm">
              <li className="flex items-start">
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-2 mt-0.5 flex-shrink-0">1</span>
                <span className="font-medium">This test must be completed in <span className="font-bold text-amber-900">fullscreen mode</span></span>
              </li>
              <li className="flex items-start">
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-2 mt-0.5 flex-shrink-0">2</span>
                <span className="font-medium">You have <span className="font-bold text-amber-900">{2 - warningCount} warnings</span> remaining</span>
              </li>
              <li className="flex items-start">
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-2 mt-0.5 flex-shrink-0">3</span>
                <span className="font-medium">If you switch tabs or exit fullscreen, your test will be <span className="font-bold text-amber-900">automatically submitted</span></span>
              </li>
            </ul>
          </div>
          <Button
            onClick={handleStartTest}
            variant="primary"
            size="lg"
            curve="curve"
            className="w-full max-w-md text-base font-bold py-3 shadow-lg hover:shadow-xl"
          >
            {warningCount > 0 ? (
              <span className="flex items-center justify-center">
                <FaExpand className="mr-2" /> Re-enter Fullscreen to Continue
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <FaPlay className="mr-2" /> Enter Fullscreen and Start Test
              </span>
            )}
          </Button>
        </div>
      ) : (
        <>
          <div className="w-full max-w-4xl bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-5 border border-white/60 flex flex-col">
            {/* Header Section */}
            <div className="w-full flex flex-col lg:flex-row justify-between items-center py-2 mb-4 border-b border-gray-200/40">
              <div className="flex items-center mb-2 lg:mb-0">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl text-white mr-3 shadow-sm">
                  <img src={logoBase64} alt="Daily Test Logo" className="w-6 h-6 object-contain" />
                </div>
                <div>
                  <h2 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-1">Daily Assessment</h2>
                  <div className="flex items-center text-xs text-gray-600">
                    <span className="font-medium">Question {questionNumberDisplay} of {totalQuestionsCount}</span>
                    <span className="mx-1">•</span>
                    <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                      {currentQuestion?.questionType === 'mcq' && 'Multiple Choice'}
                      {currentQuestion?.questionType === 'fill-in-blank' && 'Fill in Blank'}
                      {currentQuestion?.questionType === 'code' && 'Coding Challenge'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Timer Section */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {totalTimeLeft !== null && (
                  <div className={`flex items-center font-bold px-3 py-1.5 rounded-lg shadow-xs text-xs ${
                    totalTimeLeft <= 60 
                      ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' 
                      : 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700'
                  }`}>
                    <FaClock className="mr-1" /> 
                    <div className="text-left">
                      <div className="font-mono text-sm">{Math.floor(totalTimeLeft / 60).toString().padStart(2, '0')}:{(totalTimeLeft % 60).toString().padStart(2, '0')}</div>
                    </div>
                  </div>
                )}
                <div className={`flex items-center font-bold px-3 py-1.5 rounded-lg shadow-xs text-xs ${
                  timerDanger 
                    ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' 
                    : 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700'
                }`}>
                  <FaClock className="mr-1" /> 
                  <span className="font-mono">{localTimeLeft}s</span>
                </div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full mb-4">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span className="font-bold text-gray-800">Test Progress</span>
                <span className="font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                  {Math.round((questionNumberDisplay / totalQuestionsCount) * 100)}% Complete
                </span>
              </div>
              <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${(questionNumberDisplay / totalQuestionsCount) * 100}%` }}
                />
              </div>
            </div>
            
            {/* Section Navigation */}
            <div className="w-full mb-5">
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSectionNavigation('mcq')}
                  disabled={isSectionLocked('mcq')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center transition-all ${
                    currentSection === 'mcq' 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md' 
                      : isSectionCompleted('mcq')
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                        : isSectionLocked('mcq')
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-white text-gray-700 border border-gray-200'
                  }`}
                >
                  <span className="bg-white/20 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] mr-1">MCQ</span>
                  MC ({mcqQuestions.length})
                  {isSectionLocked('mcq') && <FaLock className="ml-1" size={10} />}
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionNavigation('fill-in-blank')}
                  disabled={isSectionLocked('fill-in-blank')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center transition-all ${
                    currentSection === 'fill-in-blank' 
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md' 
                      : isSectionCompleted('fill-in-blank')
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                        : isSectionLocked('fill-in-blank')
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-white text-gray-700 border border-gray-200'
                  }`}
                >
                  <span className="bg-white/20 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] mr-1">FIB</span>
                  FB ({fillInBlankQuestions.length})
                  {isSectionLocked('fill-in-blank') && <FaLock className="ml-1" size={10} />}
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionNavigation('code')}
                  disabled={isSectionLocked('code')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center transition-all ${
                    currentSection === 'code' 
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md' 
                      : isSectionCompleted('code')
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                        : isSectionLocked('code')
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-white text-gray-700 border border-gray-200'
                  }`}
                >
                  <span className="bg-white/20 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] mr-1">COD</span>
                  CD ({codeQuestions.length})
                  {isSectionLocked('code') && <FaLock className="ml-1" size={10} />}
                </button>
              </div>
            </div>
            
            {/* Question Display */}
            <div className="w-full mb-5 flex-grow">
              <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200/40 shadow-sm p-5">
                <QuestionDisplay
                  question={currentQuestion}
                  onOptionSelect={handleOptionSelectedAndAdvance}
                  selectedOption={selectedOption}
                  answerSelectedForCurrentQuestion={hasAnsweredCurrentQuestion}
                  timerActive={isTimerActive}
                  onFillInBlankChange={handleFillInBlankChange}
                  fillInBlankAnswer={fillInBlankAnswer}
                  onCodeChange={handleCodeChange}
                  codeAnswer={codeAnswer}
                />
              </div>
            </div>
            
            {/* Code Execution Panel */}
            {currentQuestion && currentQuestion.questionType === 'code' && (
              <div className="w-full mb-5">
                <div className="bg-gradient-to-br from-gray-50 to-green-50 rounded-xl p-4 border border-gray-200/40 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h3 className="text-base font-bold text-gray-800 flex items-center">
                      <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded mr-2">EDITOR</span>
                      Code Workspace
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={selectedLanguage}
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white font-medium"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                        <option value="c">C</option>
                      </select>
                      <Button
                        onClick={handleRunCode}
                        disabled={isRunningCode}
                        className="flex items-center px-3 py-1.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm disabled:opacity-50"
                      >
                        <FaPlay className="mr-1" size={12} />
                        {isRunningCode ? 'Running...' : 'Run'}
                      </Button>
                    </div>
                  </div>
                  
                  {codeOutput && (
                    <div className="mb-4 p-3 bg-gray-800 rounded-lg border border-gray-700">
                      <h4 className="font-bold text-gray-200 mb-2 flex items-center text-sm">
                        <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-1.5 py-0.5 rounded mr-1">OUTPUT</span>
                        Execution Result
                      </h4>
                      <pre className="text-xs text-green-400 whitespace-pre-wrap font-mono bg-gray-900/30 p-2 rounded">{codeOutput}</pre>
                    </div>
                  )}
                  
                  {/* Test Case Results */}
                  {testCaseResults.length > 0 && (
                    <div className="mb-4 p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                      <h4 className="font-bold text-green-800 mb-3 flex items-center text-sm">
                        <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-1.5 py-0.5 rounded mr-1">TESTS</span>
                        Test Case Results
                      </h4>
                      <div className="space-y-2">
                        {testCaseResults.map((result, index) => (
                          <div 
                            key={index} 
                            className={`p-2 rounded-lg border text-xs ${
                              result.passed 
                                ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
                                : 'bg-gradient-to-r from-red-50 to-orange-50 border-red-200'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-bold text-gray-800">Test {index + 1}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                result.passed 
                                  ? 'bg-green-500 text-white' 
                                  : 'bg-red-500 text-white'
                              }`}>
                                {result.passed ? 'PASS' : 'FAIL'}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                              <div className="bg-white p-2 rounded border border-gray-200">
                                <span className="text-gray-500 text-[10px] font-bold block mb-0.5">INPUT</span>
                                <span className="font-mono text-gray-800 text-xs">{result.input}</span>
                              </div>
                              <div className="bg-white p-2 rounded border border-gray-200">
                                <span className="text-gray-500 text-[10px] font-bold block mb-0.5">EXPECTED</span>
                                <span className="font-mono text-gray-800 text-xs">{result.expected}</span>
                              </div>
                              <div className="bg-white p-2 rounded border border-gray-200">
                                <span className="text-gray-500 text-[10px] font-bold block mb-0.5">ACTUAL</span>
                                <span className="font-mono text-gray-800 text-xs">{result.actual}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg text-white text-center text-xs font-bold">
                        Passed: {testCaseResults.filter(t => t.passed).length}/{testCaseResults.length}
                      </div>
                    </div>
                  )}
                  
                  {/* Sample Test Cases */}
                  {currentQuestion.testCases && currentQuestion.testCases.length > 0 && (
                    <div className="p-3 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg border border-amber-200">
                      <h4 className="font-bold text-amber-800 mb-3 flex items-center text-sm">
                        <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-1.5 py-0.5 rounded mr-1">SAMPLE</span>
                        Sample Test Cases
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {currentQuestion.testCases.map((testCase, index) => (
                          <div key={index} className="flex flex-wrap gap-2 text-xs p-2 bg-white rounded-lg border border-amber-200">
                            <div className="flex-1">
                              <span className="text-amber-700 text-[10px] font-bold block mb-0.5">INPUT</span>
                              <span className="font-mono bg-amber-100 px-2 py-1 rounded text-amber-800">{testCase.input}</span>
                            </div>
                            <div className="flex-1">
                              <span className="text-amber-700 text-[10px] font-bold block mb-0.5">EXPECTED</span>
                              <span className="font-mono bg-amber-100 px-2 py-1 rounded text-amber-800">{testCase.output}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Navigation Buttons */}
            <div className="w-full flex flex-wrap justify-between gap-3 pt-4 border-t border-gray-200/40">
              <Button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg text-sm disabled:opacity-50"
              >
                <FaArrowLeft className="mr-1" size={14} />
                Prev
              </Button>
              
              <div className="flex flex-wrap gap-2">
                {currentQuestionIndex < totalQuestionsCount - 1 ? (
                  <>
                    {hasAnsweredCurrentQuestion ? (
                      <Button
                        onClick={handleNextQuestion}
                        className="flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm"
                      >
                        Next
                        <FaArrowRight className="ml-1" size={14} />
                      </Button>
                    ) : (
                      <Button
                        onClick={handleNextQuestion}
                        disabled
                        className="flex items-center px-4 py-2 bg-gray-200 text-gray-500 rounded-lg text-sm"
                      >
                        Next
                        <FaArrowRight className="ml-1" size={14} />
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    onClick={handleSubmitTest}
                    className="flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm"
                  >
                    Submit
                    <FaCheckCircle className="ml-1" size={14} />
                  </Button>
                )}
              </div>
            </div>
            
            {timeUp && (
              <div className="fixed bottom-4 right-4 text-red-500 font-bold flex items-center bg-gradient-to-r from-red-50 to-orange-50 rounded-xl px-3 py-2 shadow-lg border border-red-200 text-sm">
                <FaTimesCircle className="mr-2" size={16} /> Time's up! Moving to next...
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default WorkerTestPage;