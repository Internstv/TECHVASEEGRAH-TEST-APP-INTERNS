import React, { useRef } from 'react';
import CodeEditor from '../questions/CodeEditor';

function QuestionDisplay({ question, selectedOption, onOptionSelect, answerSelectedForCurrentQuestion, timerActive, onFillInBlankChange, fillInBlankAnswer, onCodeChange, codeAnswer }) {
    if (!question) {
        return <p className="text-center py-8 text-gray-500">Loading question...</p>;
    }

    // Handle code questions
    if (question.questionType === 'code') {
        const shouldDisableEditor = answerSelectedForCurrentQuestion || !timerActive;
        
        return (
            <div className="space-y-8">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl p-8 border-2 border-green-200 shadow-lg">
                    <div className="flex items-center mb-4">
                        <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full mr-3">CODING</span>
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                            {question.questionText}
                        </h2>
                    </div>
                    <div className="flex items-center bg-white rounded-xl px-5 py-3 shadow-sm border border-green-100">
                        <span className="text-green-600 font-bold mr-3 text-lg">⏱️</span>
                        <span className="text-gray-700 font-medium">
                            <strong>Time allocated:</strong> {question.timeDuration} seconds
                        </span>
                    </div>
                </div>
                
                <div className="bg-white rounded-3xl border-2 border-gray-200 shadow-lg p-2 transition-all duration-300 hover:shadow-xl">
                    <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-t-2xl px-5 py-4 border-b-2 border-gray-200">
                        <h3 className="font-bold text-gray-800 flex items-center text-xl">
                            <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold px-3 py-1 rounded mr-3">CODE</span>
                            Your Solution
                        </h3>
                    </div>
                    <div className="p-5">
                        <CodeEditor
                            code={codeAnswer || question.codeSnippet || ''}
                            onChange={onCodeChange}
                            language={question.language || 'javascript'}
                            className={shouldDisableEditor ? 'opacity-70' : ''}
                        />
                        {shouldDisableEditor && (
                            <div className="mt-4 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl shadow-sm">
                                <p className="text-amber-800 font-bold flex items-center">
                                    <span className="text-xl mr-2">⚠️</span>
                                    You can no longer edit your code for this question.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Handle fill-in-blank questions
    if (question.questionType === 'fill-in-blank') {
        const shouldDisableInput = answerSelectedForCurrentQuestion || !timerActive;
        
        // Enhanced input handler
        const handleInputChange = (e) => {
            // Allow all characters for fill-in-blank
            onFillInBlankChange(e.target.value);
        };
        
        return (
            <div className="space-y-8">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl p-8 border-2 border-green-200 shadow-lg">
                    <div className="flex items-center mb-4">
                        <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full mr-3">FILL IN BLANK</span>
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                            {question.questionText}
                        </h2>
                    </div>
                    <div className="flex items-center bg-white rounded-xl px-5 py-3 shadow-sm border border-green-100">
                        <span className="text-green-600 font-bold mr-3 text-lg">⏱️</span>
                        <span className="text-gray-700 font-medium">
                            <strong>Time allocated:</strong> {question.timeDuration} seconds
                        </span>
                    </div>
                </div>
                
                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-3xl p-2 border-2 border-amber-200 shadow-lg transition-all duration-300 hover:shadow-xl">
                    <div className="bg-gradient-to-r from-amber-100 to-yellow-100 rounded-t-2xl px-5 py-4 border-b-2 border-amber-200">
                        <h3 className="font-bold text-amber-800 flex items-center text-xl">
                            <span className="bg-gradient-to-r from-amber-600 to-orange-600 text-white text-sm font-bold px-3 py-1 rounded mr-3">ANSWER</span>
                            Your Response
                        </h3>
                    </div>
                    <div className="p-5">
                        <div className="relative">
                            <textarea
                                value={fillInBlankAnswer || ''}
                                onChange={handleInputChange}
                                disabled={shouldDisableInput}
                                placeholder="Type your complete answer here... You can write multiple words, sentences, or paragraphs."
                                rows={6}
                                className={`w-full p-5 text-xl border-2 rounded-2xl focus:ring-3 focus:ring-amber-500 focus:border-amber-500 font-semibold transition-all duration-300 shadow-sm resize-y ${
                                    shouldDisableInput ? 'bg-gray-100 opacity-70 cursor-not-allowed border-gray-300' : 'bg-white border-amber-400 hover:border-amber-500'
                                }`}
                                style={{ 
                                    minHeight: '150px',
                                    fontSize: '18px',
                                    lineHeight: '1.6',
                                    fontFamily: 'inherit'
                                }}
                                // Add attributes to prevent browser interference
                                autoComplete="off"
                                autoCorrect="off"
                                autoCapitalize="off"
                                spellCheck="false"
                                // Set explicit max length to allow many characters
                                maxLength={2000}
                            />
                            {fillInBlankAnswer && (
                                <div className="absolute top-3 right-3">
                                    <span className="text-gray-600 text-sm bg-white/95 px-3 py-1.5 rounded-lg font-bold shadow-md border border-amber-200">
                                        {fillInBlankAnswer.length} / 2000 characters
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl shadow-sm">
                                <p className="text-blue-800 font-semibold flex items-center text-sm">
                                    <span className="text-lg mr-2">📝</span>
                                    Multiple words and sentences allowed
                                </p>
                            </div>
                            <div className="p-3 bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200 rounded-xl shadow-sm">
                                <p className="text-green-800 font-semibold flex items-center text-sm">
                                    <span className="text-lg mr-2">✨</span>
                                    Express your answer fully
                                </p>
                            </div>
                        </div>
                        {shouldDisableInput && (
                            <div className="mt-4 p-4 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-xl shadow-sm animate-pulse">
                                <p className="text-red-800 font-bold flex items-center">
                                    <span className="text-xl mr-2">🔒</span>
                                    Answer submitted! You can no longer edit this response.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Handle MCQ questions with immediate feedback
    const shouldDisableOptions = answerSelectedForCurrentQuestion || !timerActive;

    // Handle option selection with immediate visual feedback
    const handleOptionClick = (index) => {
        if (!shouldDisableOptions) {
            onOptionSelect(index);
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl p-8 border-2 border-green-200 shadow-lg">
                <div className="flex items-center mb-4">
                    <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full mr-3">MULTIPLE CHOICE</span>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                        {question.questionText}
                    </h2>
                </div>
                <div className="flex items-center bg-white rounded-xl px-5 py-3 shadow-sm border border-green-100">
                    <span className="text-green-600 font-bold mr-3 text-lg">⏱️</span>
                    <span className="text-gray-700 font-medium">
                        <strong>Time allocated:</strong> {question.timeDuration} seconds
                    </span>
                </div>
            </div>
            
            <div className="space-y-4">
                {question.options.map((option, index) => {
                    // Determine the styling based on selection and correctness
                    let optionStyle = 'bg-white hover:bg-gray-50 border-gray-300 shadow-md hover:shadow-lg';
                    let icon = null;
                    
                    if (answerSelectedForCurrentQuestion) {
                        // After answer is submitted, show correct/incorrect
                        if (index === question.correctOption) {
                            optionStyle = 'bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-500 shadow-xl';
                            icon = (
                                <div className="flex items-center gap-2">
                                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">Correct Answer</span>
                                    <span className="text-green-600 font-extrabold text-3xl">✓</span>
                                </div>
                            );
                        } else if (selectedOption === index) {
                            optionStyle = 'bg-gradient-to-r from-red-100 to-orange-100 border-2 border-red-500 shadow-xl';
                            icon = (
                                <div className="flex items-center gap-2">
                                    <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">Your Answer</span>
                                    <span className="text-red-600 font-extrabold text-3xl">✗</span>
                                </div>
                            );
                        }
                    } else if (selectedOption === index) {
                        // Before submission, show selected option
                        optionStyle = 'bg-gradient-to-r from-blue-100 to-blue-200 border-2 border-blue-500 shadow-lg';
                        icon = (
                            <div className="flex items-center">
                                <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold">Selected</span>
                            </div>
                        );
                    }

                    return (
                        <div
                            key={index}
                            onClick={() => handleOptionClick(index)}
                            className={`flex items-center justify-between p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 transform hover:scale-[1.01] ${optionStyle} ${
                                shouldDisableOptions ? 'opacity-80 cursor-not-allowed' : 'hover:translate-x-1'
                            }`}
                        >
                            <div className="flex items-center flex-grow">
                                <div className={`flex items-center justify-center w-10 h-10 rounded-full mr-4 flex-shrink-0 font-bold text-lg ${
                                    answerSelectedForCurrentQuestion && index === question.correctOption 
                                        ? 'bg-green-500 text-white'
                                        : answerSelectedForCurrentQuestion && selectedOption === index
                                        ? 'bg-red-500 text-white'
                                        : selectedOption === index
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-gray-200 text-gray-700'
                                }`}>
                                    {String.fromCharCode(65 + index)}
                                </div>
                                <span className={`text-lg flex-grow font-medium ${
                                    answerSelectedForCurrentQuestion && index === question.correctOption
                                        ? 'text-green-900 font-bold'
                                        : answerSelectedForCurrentQuestion && selectedOption === index
                                        ? 'text-red-900 font-bold'
                                        : selectedOption === index
                                        ? 'text-blue-900 font-semibold'
                                        : 'text-gray-800'
                                }`}>
                                    {option}
                                </span>
                            </div>
                            {icon}
                        </div>
                    );
                })}
            </div>
            
            {/* Show feedback after answer selection */}
            {answerSelectedForCurrentQuestion && (
                <div className={`p-5 rounded-2xl border-2 shadow-lg animate-pulse ${
                    selectedOption === question.correctOption
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-400'
                        : 'bg-gradient-to-r from-red-50 to-orange-50 border-red-400'
                }`}>
                    <p className={`font-bold text-lg flex items-center gap-3 ${
                        selectedOption === question.correctOption ? 'text-green-800' : 'text-red-800'
                    }`}>
                        <span className="text-3xl">
                            {selectedOption === question.correctOption ? '🎉' : '💡'}
                        </span>
                        <span>
                            {selectedOption === question.correctOption 
                                ? 'Excellent! You got it right!' 
                                : 'The correct answer is highlighted in green above.'}
                        </span>
                    </p>
                </div>
            )}
        </div>
    );
}

export default QuestionDisplay;