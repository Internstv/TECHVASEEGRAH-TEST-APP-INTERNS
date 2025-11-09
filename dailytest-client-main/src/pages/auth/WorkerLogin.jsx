// frontend/src/pages/auth/WorkerLogin.jsx
import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, AlertCircle, Search, User, Building, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import Button from '../../components/common/Button';
import WorkerLoginModal from '../../components/worker/WorkerLoginModal';

function WorkerLogin() {
  const [workers, setWorkers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingWorkers, setLoadingWorkers] = useState(true);

  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const fetchWorkers = async () => {
      setLoadingWorkers(true);
      try {
        const res = await api.get('/workers');
        setWorkers(res.data);
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load worker profiles.');
      } finally {
        setLoadingWorkers(false);
      }
    };
    fetchWorkers();
  }, []);

  const filteredWorkers = workers.filter((worker) => {
    return (
      worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (worker.workerId && worker.workerId.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  const handleWorkerSelect = (worker) => {
    setSelectedWorker(worker);
  };

  const handleLogin = async (worker, password) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/worker/login', {
        workerId: worker.workerId,
        password,
      });

      login(res.data);
      setLoading(false);
      setSelectedWorker(null);
      navigate(`/worker`);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid password.');
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedWorker(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-transparent rounded-full blur-3xl -translate-x-32 -translate-y-32 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-transparent rounded-full blur-3xl translate-x-32 translate-y-32 animate-pulse"></div>
      
      <div className="w-full max-w-4xl mx-auto z-10">
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl text-white mb-6 shadow-lg">
            <Lock className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-3">Employee Login</h1>
          <p className="text-gray-600 max-w-md mx-auto">
            Select your profile to begin the daily test
          </p>
        </div>

        {/* Search Section */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 mb-8 border border-white/50">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-lg border border-emerald-200 rounded-xl focus:ring-4 focus:ring-emerald-300/30 focus:border-emerald-500 transition-all duration-300 bg-white"
              autoFocus
            />
          </div>
        </div>

        {/* Workers Grid */}
        {loadingWorkers ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white/50 rounded-2xl border border-emerald-100/50">
            <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <span className="text-emerald-700 font-semibold text-lg">Loading employee profiles...</span>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <p className="text-rose-600 font-semibold text-lg">{error}</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-4 bg-rose-500 hover:bg-rose-600 text-white"
            >
              Try Again
            </Button>
          </div>
        ) : filteredWorkers.length === 0 ? (
          <div className="flex flex-col items-center py-16 bg-white/50 rounded-2xl border border-emerald-100/50">
            <div className="p-5 bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mb-6">
              <Search className="h-10 w-10 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No employees found</h3>
            <p className="text-emerald-600 max-w-md text-center">
              {searchTerm 
                ? "No results match your search. Try adjusting your search term." 
                : "No employee profiles are available at this time."}
            </p>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-white/50">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWorkers.map((worker) => (
                <button
                  key={worker._id}
                  onClick={() => handleWorkerSelect(worker)}
                  className="flex flex-col items-center p-6 bg-gradient-to-br from-white to-emerald-50/50 rounded-xl border border-emerald-100/50 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 group"
                >
                  <div className="relative mb-4">
                    <div className="p-4 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-2xl text-emerald-600 group-hover:from-emerald-200 group-hover:to-teal-200 transition-colors">
                      <User className="w-8 h-8" />
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                      <Building className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-emerald-700 transition-colors">
                    {worker.name}
                  </h3>
                  <p className="text-emerald-600 font-medium">
                    ID: {worker.workerId}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Login Modal */}
      {selectedWorker && (
        <WorkerLoginModal
          isOpen={!!selectedWorker}
          onClose={handleCloseModal}
          worker={selectedWorker}
          onSubmit={handleLogin}
          loading={loading}
          error={error}
        />
      )}
    </div>
  );
}

export default WorkerLogin;