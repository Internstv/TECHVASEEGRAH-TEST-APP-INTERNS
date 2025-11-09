// frontend/src/components/worker/DailyTopicForm.jsx
import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import InputField from '../common/InputField';
import Button from '../common/Button';

const DailyTopicForm = ({ onTopicSubmitted }) => {
  const { user } = useAuth();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await api.post('/topics', { workerId: user._id, topic });
      setMessage('Your topic for today has been submitted. Thank you!');
      setTopic('');
      if (onTopicSubmitted) {
        onTopicSubmitted();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit topic.');
    } finally {
      setLoading(false);
    }
  };

  if (message) {
    return (
      <div className="bg-gradient-to-r from-green-100 to-emerald-100 border-l-4 border-green-500 text-green-900 p-6 rounded-3xl shadow-lg border-2 border-green-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-6 w-6 text-green-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-lg font-bold">{message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 p-8 rounded-3xl shadow-2xl border-2 border-gray-200 transition-all duration-300 hover:shadow-3xl">
      <div className="flex items-center mb-6">
        <div className="p-4 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl text-white mr-4 shadow-lg transform transition-transform duration-300 hover:scale-110">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Daily Learning Log</h3>
          <p className="text-base text-gray-600 mt-1">Share what you studied today</p>
        </div>
      </div>
      
      <p className="text-gray-700 mb-6 text-lg font-medium">What was the main topic you studied or worked on today?</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="dailyTopic" className="block text-base font-bold text-gray-800 mb-3">
            Enter Topic
          </label>
          <InputField
            label=""
            type="text"
            id="dailyTopic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            placeholder="e.g., React Hooks, Data Structures, Python Flask"
            className="w-full px-5 py-4 text-lg border-2 border-gray-300 rounded-2xl focus:ring-3 focus:ring-green-500 focus:border-transparent transition-all duration-300 shadow-sm"
          />
        </div>
        
        {error && (
          <div className="rounded-2xl bg-gradient-to-r from-red-50 to-orange-50 p-5 border-2 border-red-200 shadow-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-base font-bold text-red-800">{error}</h3>
              </div>
            </div>
          </div>
        )}
        
        <Button
          type="submit"
          disabled={loading}
          className="w-full py-4 px-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl hover:shadow-xl disabled:opacity-50 font-bold text-lg transition-all duration-300 flex items-center justify-center transform hover:scale-105"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-4 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Submitting...
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Submit Topic for Today
            </>
          )}
        </Button>
      </form>
    </div>
  );
};

export default DailyTopicForm;