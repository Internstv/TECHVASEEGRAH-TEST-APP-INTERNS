import React, { useState } from 'react';
import CodeEditor from './CodeEditor';
import Button from '../common/Button';
import api from '../../services/api';

const CodeQuestionBuilder = ({ selectedWorkers, onAddQuestion, onCancel }) => {
  const [questionData, setQuestionData] = useState({
    questionText: '',
    codeSnippet: '',
    language: 'javascript',
    solution: '',
    testCases: [{ input: '', output: '' }],
    difficulty: 'Medium',
    timeDuration: 60 // Default time duration for code questions
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationTopic, setGenerationTopic] = useState('');

  const handleInputChange = (field, value) => {
    setQuestionData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTestCaseChange = (index, field, value) => {
    const updatedTestCases = [...questionData.testCases];
    updatedTestCases[index][field] = value;
    setQuestionData(prev => ({
      ...prev,
      testCases: updatedTestCases
    }));
  };

  const addTestCase = () => {
    setQuestionData(prev => ({
      ...prev,
      testCases: [...prev.testCases, { input: '', output: '' }]
    }));
  };

  const removeTestCase = (index) => {
    if (questionData.testCases.length > 1) {
      const updatedTestCases = [...questionData.testCases];
      updatedTestCases.splice(index, 1);
      setQuestionData(prev => ({
        ...prev,
        testCases: updatedTestCases
      }));
    }
  };

  // Generate code question using AI
  const generateCodeQuestion = async () => {
    if (!generationTopic.trim()) {
      alert('Please enter a topic for code generation');
      return;
    }

    setIsGenerating(true);
    try {
      // Call the backend API to generate a code question
      const response = await api.post('/questions/generate-code-question', {
        topic: generationTopic,
        language: questionData.language,
        difficulty: questionData.difficulty
      });

      if (response.data && response.data.question) {
        const generatedQuestion = response.data.question;
        setQuestionData(prev => ({
          ...prev,
          questionText: generatedQuestion.questionText || prev.questionText,
          codeSnippet: generatedQuestion.codeSnippet || prev.codeSnippet,
          solution: generatedQuestion.solution || prev.solution,
          testCases: generatedQuestion.testCases && generatedQuestion.testCases.length > 0 
            ? generatedQuestion.testCases 
            : prev.testCases
        }));
        alert('Code question generated successfully!');
      } else {
        alert('Failed to generate code question. Please try again.');
      }
    } catch (error) {
      console.error('Error generating code question:', error);
      alert('Failed to generate code question. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!questionData.questionText.trim()) {
      alert('Please enter a question title');
      return;
    }
    
    if (!questionData.codeSnippet.trim()) {
      alert('Please enter the code snippet');
      return;
    }
    
    if (!questionData.solution.trim()) {
      alert('Please enter the solution code');
      return;
    }
    
    if (questionData.testCases.some(tc => !tc.input.trim() || !tc.output.trim())) {
      alert('Please fill in all test case inputs and outputs');
      return;
    }
    
    if (selectedWorkers.length === 0) {
      alert('Please select at least one employee');
      return;
    }
    
    if (questionData.timeDuration < 10 || questionData.timeDuration > 3600) {
      alert('Time duration must be between 10 seconds and 1 hour (3600 seconds)');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // For each selected worker, create a question
      const promises = selectedWorkers.map(async (workerId) => {
        // Format the question data for the backend
        const formattedQuestion = {
          worker: workerId,
          questionText: questionData.questionText,
          codeSnippet: questionData.codeSnippet,
          solution: questionData.solution,
          testCases: questionData.testCases,
          language: questionData.language,
          difficulty: questionData.difficulty,
          questionType: 'code',
          timeDuration: parseInt(questionData.timeDuration), // Specific time for code questions
          totalTestDuration: 600 // Default total test duration
        };
        
        // Save the question to the backend
        return await api.post('/questions', formattedQuestion);
      });
      
      // Wait for all questions to be created
      await Promise.all(promises);
      
      onAddQuestion(questionData);
    } catch (error) {
      console.error('Error saving code questions:', error);
      alert('Failed to save code questions. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-6">Create Code Question</h3>
      <p className="text-sm text-gray-600 mb-4">
        This code question will be assigned to {selectedWorkers.length} selected employee(s).
      </p>
      
      {/* AI Code Generation Section */}
      <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
        <h4 className="font-semibold text-green-800 mb-3">AI Code Question Generator</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
          <div>
            <label className="block text-sm font-medium text-green-700 mb-1">Topic</label>
            <input
              type="text"
              value={generationTopic}
              onChange={(e) => setGenerationTopic(e.target.value)}
              className="w-full p-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="e.g., Array manipulation, String reversal"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-700 mb-1">Language</label>
            <select
              value={questionData.language}
              onChange={(e) => {
                handleInputChange('language', e.target.value);
                setQuestionData(prev => ({
                  ...prev,
                  language: e.target.value
                }));
              }}
              className="w-full p-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-700 mb-1">Difficulty</label>
            <select
              value={questionData.difficulty}
              onChange={(e) => {
                handleInputChange('difficulty', e.target.value);
                setQuestionData(prev => ({
                  ...prev,
                  difficulty: e.target.value
                }));
              }}
              className="w-full p-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>
        <Button 
          type="button" 
          onClick={generateCodeQuestion}
          disabled={isGenerating || !generationTopic.trim()}
          variant="primary"
          className="disabled:opacity-50 flex items-center"
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            'Generate Code Question'
          )}
        </Button>
        <p className="text-xs text-blue-600 mt-2">AI will generate a code snippet, solution, and test cases based on the topic</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Question Title
          </label>
          <input
            type="text"
            value={questionData.questionText}
            onChange={(e) => handleInputChange('questionText', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="e.g., Implement a function to reverse a string"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Programming Language
            </label>
            <select
              value={questionData.language}
              onChange={(e) => handleInputChange('language', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Duration (seconds)
            </label>
            <input
              type="number"
              min="10"
              max="3600"
              value={questionData.timeDuration}
              onChange={(e) => handleInputChange('timeDuration', parseInt(e.target.value) || 0)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="60"
            />
            <p className="text-xs text-gray-500 mt-1">Time allowed for this question (10-3600 seconds)</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Code Snippet (Starter Code)
          </label>
          <CodeEditor
            code={questionData.codeSnippet}
            onChange={(code) => handleInputChange('codeSnippet', code)}
            language={questionData.language}
            placeholder="// Write the starter code here..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Solution Code
          </label>
          <CodeEditor
            code={questionData.solution}
            onChange={(code) => handleInputChange('solution', code)}
            language={questionData.language}
            placeholder="// Write the solution code here..."
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Test Cases
            </label>
            <Button 
              type="button" 
              onClick={addTestCase}
              size="sm"
              curve="curve"
            >
              Add Test Case
            </Button>
          </div>
          
          {questionData.testCases.map((testCase, index) => (
            <div key={index} className="mb-3 p-3 border border-gray-200 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Input</label>
                  <input
                    type="text"
                    value={testCase.input}
                    onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded text-sm"
                    placeholder="Input values"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Expected Output</label>
                  <input
                    type="text"
                    value={testCase.output}
                    onChange={(e) => handleTestCaseChange(index, 'output', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded text-sm"
                    placeholder="Expected result"
                  />
                </div>
              </div>
              {questionData.testCases.length > 1 && (
                <Button
                  type="button"
                  onClick={() => removeTestCase(index)}
                  variant="tertiary"
                  size="sm"
                  curve="curve"
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </Button>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            type="button" 
            onClick={onCancel}
            variant="tertiary"
            size="lg"
            curve="curve"
            className="px-6 py-3"
            disabled={isSubmitting || isGenerating}
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            variant="primary"
            size="lg"
            curve="curve"
            className="px-6 py-3"
            disabled={isSubmitting || isGenerating}
          >
            {isSubmitting ? 'Saving...' : 'Add Code Question'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CodeQuestionBuilder;