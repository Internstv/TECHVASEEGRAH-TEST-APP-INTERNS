// frontend/src/pages/admin/TestResultsPage.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Loader from '../../components/common/Loader';
import TestResultDetail from '../../components/results/TestResultDetail';
import { ArrowLeft, Search, Download, Filter } from 'lucide-react';

const TestResultsPage = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedResult, setSelectedResult] = useState(null);
  const [filters, setFilters] = useState({
    workerId: '',
    topic: '',
    dateFrom: '',
    dateTo: '',
    status: '',
    page: 1,
    limit: 10
  });
  const [workers, setWorkers] = useState([]);
  const [topics, setTopics] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch workers for filter dropdown
  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const response = await api.get('/workers');
        setWorkers(response.data);
      } catch (err) {
        console.error('Error fetching workers:', err);
      }
    };

    fetchWorkers();
  }, []);

  // Fetch topics for filter dropdown
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        // Assuming there's a topics endpoint
        // If not, we can extract unique topics from results
      } catch (err) {
        console.error('Error fetching topics:', err);
      }
    };

    fetchTopics();
  }, []);

  // Fetch test results
  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        
        Object.keys(filters).forEach(key => {
          if (filters[key]) {
            params.append(key, filters[key]);
          }
        });

        const response = await api.get(`/results/all?${params.toString()}`);
        setResults(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load test results.');
        console.error('Error fetching test results:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filter changes
    }));
  };

  const handleExport = async (format) => {
    try {
      const params = new URLSearchParams();
      
      Object.keys(filters).forEach(key => {
        if (filters[key] && key !== 'page' && key !== 'limit') {
          params.append(key, filters[key]);
        }
      });

      let response;
      if (format === 'excel') {
        response = await api.get(`/results/export/excel?${params.toString()}`);
        // In a real implementation, this would download an actual Excel file
        alert('Excel export functionality would download a file here. For now, check console for data.');
        console.log('Excel export data:', response.data);
      } else if (format === 'pdf') {
        response = await api.get(`/results/export/pdf?${params.toString()}`);
        // In a real implementation, this would download an actual PDF file
        alert('PDF export functionality would download a file here. For now, check console for data.');
        console.log('PDF export data:', response.data);
      }
    } catch (err) {
      console.error(`Error exporting to ${format}:`, err);
      alert(`Failed to export results to ${format}.`);
    }
  };

  const getStatusColor = (status) => {
    return status === 'Pass' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  if (selectedResult) {
    return (
      <TestResultDetail 
        testAttemptId={selectedResult} 
        onBack={() => setSelectedResult(null)} 
      />
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-100 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Test Results</h1>
        <p className="text-gray-600">View and manage all employee test results</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Filter Results</h2>
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              variant="tertiary"
              size="md"
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            >
              <Filter className="h-4 w-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={() => handleExport('excel')}
                variant="primary"
                size="md"
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
              >
                <Download className="h-4 w-4" />
                Excel
              </Button>
              <Button
                type="button"
                onClick={() => handleExport('pdf')}
                variant="primary"
                size="md"
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
              >
                <Download className="h-4 w-4" />
                PDF
              </Button>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
              <select
                value={filters.workerId}
                onChange={(e) => handleFilterChange('workerId', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="">All Employees</option>
                {workers.map(worker => (
                  <option key={worker._id} value={worker._id}>
                    {worker.name} ({worker.workerId})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
              <input
                type="text"
                value={filters.topic}
                onChange={(e) => handleFilterChange('topic', e.target.value)}
                placeholder="Search by topic"
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="">All Statuses</option>
                <option value="pass">Pass</option>
                <option value="fail">Fail</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Test Results</h2>
        </div>

        {loading ? (
          <Loader />
        ) : error ? (
          <div className="p-6 text-center text-red-500">{error}</div>
        ) : results.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-gray-400 mb-4">No test results found</div>
            <p className="text-gray-500">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Topic
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Percentage
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((result) => (
                  <tr key={result._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{result.workerName}</div>
                      <div className="text-sm text-gray-500">{result.workerId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.topic}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(result.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.score} / {result.totalQuestions}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.percentage}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(result.status)}`}>
                        {result.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Button
                        type="button"
                        onClick={() => setSelectedResult(result._id)}
                        variant="tertiary"
                        size="sm"
                        className="text-green-600 hover:text-green-900"
                      >
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestResultsPage;