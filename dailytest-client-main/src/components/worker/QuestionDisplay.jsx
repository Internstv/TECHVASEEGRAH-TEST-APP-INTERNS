import React, { useRef } from 'react';
import CodeEditor from '../questions/CodeEditor';

function QuestionDisplay({ question, selectedOption, onOptionSelect, answerSelectedForCurrentQuestion, timerActive, onFillInBlankChange, fillInBlankAnswer, onCodeChange, codeAnswer }) {
    if (!question) {
        return <p>Loading question...</p>;
    }

    // Handle code questions
    if (question.questionType === 'code') {
        const shouldDisableEditor = answerSelectedForCurrentQuestion || !timerActive;
        
        return (
            <div className="space-y-6">
                <div>
                    <p className="text-lg font-medium text-gray-900 mb-4">
                        {question.questionText}
                    </p>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <p className="text-sm text-blue-800">
                            <strong>Time allocated:</strong> {question.timeDuration} seconds
                        </p>
                    </div>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Solution
                    </label>
                    <CodeEditor
                        code={codeAnswer || question.codeSnippet || ''}
                        onChange={onCodeChange}
                        language={question.language || 'javascript'}
                        className={shouldDisableEditor ? 'opacity-70' : ''}
                    />
                    {shouldDisableEditor && (
                        <p className="text-sm text-gray-500 mt-2">
                            You can no longer edit your code for this question.
                        </p>
                    )}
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
            <div>
                <p className="text-lg font-medium text-gray-900 mb-4">
                    {question.questionText}
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-800">
                        <strong>Time allocated:</strong> {question.timeDuration} seconds
                    </p>
                </div>
                <div className="mt-6 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg shadow-sm">
                    <label className="block text-sm font-bold text-gray-800 mb-2">
                        Your Answer:
                    </label>
                    <div className="relative">
                        <input
                            type="text"
                            value={fillInBlankAnswer || ''}
                            onChange={handleInputChange}
                            disabled={shouldDisableInput}
                            placeholder="Type your complete answer here"
                            className={`w-full p-4 text-lg border-2 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 font-medium ${
                                shouldDisableInput ? 'bg-gray-100 opacity-70 cursor-not-allowed border-gray-300' : 'bg-white border-yellow-500'
                            }`}
                            style={{ 
                                minWidth: '300px', 
                                minHeight: '50px',
                                fontSize: '18px',
                                fontWeight: '500'
                            }}
                            // Add autocomplete off to prevent browser interference
                            autoComplete="off"
                            // Ensure the input is not restricted in any way
                            maxLength={undefined}
                            minLength={undefined}
                        />
                        {fillInBlankAnswer && (
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <span className="text-gray-400 text-sm">
                                    {fillInBlankAnswer.length} chars
                                </span>
                            </div>
                        )}
                    </div>
                    <p className="text-xs text-gray-600 mt-2 font-medium">
                        Type your complete answer above. Multiple words are allowed.
                    </p>
                </div>
            </div>
        );
    }

    // Handle MCQ questions with immediate feedback
    const shouldDisableOptions = answerSelectedForCurrentQuestion || !timerActive;

    return (
        <div>
            <p className="text-lg font-medium text-gray-900 mb-4">{question.questionText}</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                    <strong>Time allocated:</strong> {question.timeDuration} seconds
                </p>
            </div>
            <div className="space-y-3">
                {question.options.map((option, index) => {
                    // Determine the styling based on selection and correctness
                    let optionStyle = 'bg-gray-50 hover:bg-gray-100 border-gray-200';
                    if (answerSelectedForCurrentQuestion) {
                        if (index === question.correctOption) {
                            optionStyle = 'bg-green-200 border-green-600 text-green-900 font-semibold';
                        } else if (selectedOption === index) {
                            optionStyle = 'bg-red-200 border-red-600 text-red-900 font-semibold';
                        }
                    } else if (selectedOption === index) {
                        optionStyle = 'bg-green-200 border-green-600 text-green-900 font-semibold';
                    }

                    return (
                        <label
                            key={index}
                            className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all duration-200 ${optionStyle} ${
                                shouldDisableOptions ? 'opacity-70 cursor-not-allowed' : ''
                            }`}
                        >
                            <input
                                type="radio"
                                name={`question-${question._id}`}
                                value={index}
                                checked={selectedOption === index}
                                onChange={() => onOptionSelect(index)}
                                disabled={shouldDisableOptions}
                                className="form-radio h-5 w-5 text-green-600"
                            />
                            <span className="ml-3 text-lg">{option}</span>
                            {answerSelectedForCurrentQuestion && index === question.correctOption && (
                                <span className="ml-auto text-green-600 font-bold">✓ Correct</span>
                            )}
                            {answerSelectedForCurrentQuestion && selectedOption === index && index !== question.correctOption && (
                                <span className="ml-auto text-red-600 font-bold">✗ Your answer</span>
                            )}
                        </label>
                    );
                })}
            </div>
        </div>
    );
}

export default QuestionDisplay;