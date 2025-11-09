// frontend/src/components/results/TestResultDetail.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Loader from '../common/Loader';
import { ArrowLeft, CheckCircle, XCircle, Code, FileText, Hash } from 'lucide-react';
import Button from '../common/Button';

const TestResultDetail = ({ testAttemptId, onBack }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/results/detailed/${testAttemptId}`);
        setResult(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load test result details.');
        console.error('Error fetching test result:', err);
      } finally {
        setLoading(false);
      }
    };

    if (testAttemptId) {
      fetchResult();
    }
  }, [testAttemptId]);

  if (loading) return <Loader />;
  
  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Test Result Details</h2>
          <Button
            onClick={onBack}
            variant="tertiary"
            size="md"
            curve="curve"
            className="flex items-center gap-2 text-green-600 hover:text-green-800 font-semibold transition"
          >
            <ArrowLeft size={18} />
            Back
          </Button>
        </div>
        <div className="text-red-500 text-center py-8">{error}</div>
      </div>
    );
  }

  if (!result) return null;

  const { 
    worker, 
    topic, 
    score, 
    totalQuestions, 
    sectionScores, 
    percentage, 
    status, 
    createdAt, 
    answers 
  } = result;

  const getStatusColor = (status) => {
    return status === 'Pass' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getQuestionIcon = (questionType) => {
    switch (questionType) {
      case 'mcq': return <FileText className="h-5 w-5 text-blue-500" />;
      case 'fill-in-blank': return <Hash className="h-5 w-5 text-yellow-500" />;
      case 'code': return <Code className="h-5 w-5 text-purple-500" />;
      default: return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };

  const getQuestionTypeLabel = (questionType) => {
    switch (questionType) {
      case 'mcq': return 'Multiple Choice';
      case 'fill-in-blank': return 'Fill in Blank';
      case 'code': return 'Coding';
      default: return 'Unknown';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800">Test Result Details</h2>
        <Button
          onClick={onBack}
          variant="tertiary"
          size="md"
          curve="curve"
          className="flex items-center gap-2 text-green-600 hover:text-green-800 font-semibold transition"
        >
          <ArrowLeft size={18} />
          Back
        </Button>
      </div>

      {/* Summary Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Employee</h3>
            <p className="text-gray-900">{worker.name}</p>
            <p className="text-gray-500 text-sm">{worker.workerId}</p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Test Information</h3>
            <p className="text-gray-900">{topic}</p>
            <p className="text-gray-500 text-sm">
              {new Date(createdAt).toLocaleDateString()}
            </p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Overall Result</h3>
            <p className="text-2xl font-bold text-gray-900">
              {score} / {totalQuestions}
            </p>
            <p className="text-gray-500 text-sm">
              {percentage}% ({status})
            </p>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusColor(status)}`}>
              {status}
            </span>
          </div>
        </div>
      </div>

      {/* Section Scores */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Section Scores</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-5 w-5 text-blue-500" />
              <h4 className="font-semibold text-gray-700">Multiple Choice</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {sectionScores.mcq.score} / {sectionScores.mcq.total}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{ 
                  width: sectionScores.mcq.total > 0 ? 
                    `${(sectionScores.mcq.score / sectionScores.mcq.total) * 100}%` : '0%' 
                }}
              ></div>
            </div>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Hash className="h-5 w-5 text-yellow-500" />
              <h4 className="font-semibold text-gray-700">Fill in Blank</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {sectionScores.fillInBlank.score} / {sectionScores.fillInBlank.total}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-yellow-500 h-2 rounded-full" 
                style={{ 
                  width: sectionScores.fillInBlank.total > 0 ? 
                    `${(sectionScores.fillInBlank.score / sectionScores.fillInBlank.total) * 100}%` : '0%' 
                }}
              ></div>
            </div>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Code className="h-5 w-5 text-purple-500" />
              <h4 className="font-semibold text-gray-700">Coding</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {sectionScores.coding.score} / {sectionScores.coding.total}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-purple-500 h-2 rounded-full" 
                style={{ 
                  width: sectionScores.coding.total > 0 ? 
                    `${(sectionScores.coding.score / sectionScores.coding.total) * 100}%` : '0%' 
                }}
              ></div>
            </div>
            {sectionScores.coding.testCasePassRate !== undefined && (
              <p className="text-sm text-gray-500 mt-2">
                Test Cases: {Math.round(sectionScores.coding.testCasePassRate * 100)}% passed
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Question-by-Question Breakdown */}
      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Question Breakdown</h3>
        <div className="space-y-4">
          {answers.map((answer, index) => (
            <div 
              key={answer.questionId} 
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {getQuestionIcon(answer.questionType)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-500">
                        Q{index + 1} - {getQuestionTypeLabel(answer.questionType)}
                      </span>
                      {answer.isCorrect ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                    </div>
                    <p className="text-gray-900 font-medium mb-2">
                      {answer.questionText}
                    </p>
                    
                    {/* Answer display based on question type */}
                    {answer.questionType === 'mcq' && (
                      <div>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Your answer:</span> {
                            answer.options && answer.selectedOption !== null ? 
                            answer.options[answer.selectedOption] : 
                            'No answer selected'
                          }
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Correct answer:</span> {
                            answer.options && answer.correctAnswer !== null ? 
                            answer.options[answer.correctAnswer] : 
                            'N/A'
                          }
                        </p>
                      </div>
                    )}
                    
                    {answer.questionType === 'fill-in-blank' && (
                      <div>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Your answer:</span> {answer.fillInBlankAnswer || 'No answer provided'}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Correct answer:</span> {answer.correctAnswer}
                        </p>
                      </div>
                    )}
                    
                    {answer.questionType === 'code' && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Your code:</span>
                        </p>
                        <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
                          {answer.codeAnswer || '// No code provided'}
                        </pre>
                        {answer.testCaseResults && answer.testCaseResults.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">Test Case Results:</p>
                            <div className="space-y-2">
                              {answer.testCaseResults.map((test, testIndex) => (
                                <div 
                                  key={testIndex} 
                                  className={`p-2 rounded ${test.passed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}
                                >
                                  <div className="flex items-center gap-2">
                                    {test.passed ? (
                                      <CheckCircle className="h-4 w-4 text-green-500" />
                                    ) : (
                                      <XCircle className="h-4 w-4 text-red-500" />
                                    )}
                                    <span className="text-sm font-medium">
                                      Test Case {testIndex + 1}: {test.passed ? 'Passed' : 'Failed'}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-1 text-xs">
                                    <div>
                                      <span className="text-gray-500">Input:</span>
                                      <span className="ml-1 font-mono">{test.input}</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-500">Expected:</span>
                                      <span className="ml-1 font-mono">{test.expected}</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-500">Actual:</span>
                                      <span className="ml-1 font-mono">{test.actual}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  answer.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {answer.isCorrect ? 'Correct' : 'Incorrect'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TestResultDetail;