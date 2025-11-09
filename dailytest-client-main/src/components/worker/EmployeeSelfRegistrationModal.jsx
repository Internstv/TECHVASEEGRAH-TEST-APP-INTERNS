import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, IdCard, CheckCircle, AlertCircle, Loader2, Key, Building } from 'lucide-react';
import api from '../../services/api';
import Button from '../common/Button';

const EmployeeSelfRegistrationModal = ({ isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        registerNumber: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(null);
    const [showPassword, setShowPassword] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setError(''); // Clear error on input change
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Basic validation
        if (!formData.name.trim() || !formData.registerNumber.trim()) {
            setError('Please fill in all required fields.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/employee/register', {
                name: formData.name.trim(),
                registerNumber: formData.registerNumber.trim()
            });

            if (response.data.success) {
                setSuccess(response.data.employee);
                setShowPassword(true);
                // Call success callback after a short delay to show success message
                setTimeout(() => {
                    if (onSuccess) {
                        onSuccess(response.data.employee);
                    }
                }, 3000);
            }
        } catch (err) {
            console.error('Registration error:', err);
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setFormData({ name: '', registerNumber: '' });
        setError('');
        setSuccess(null);
        setShowPassword(false);
    };

    const handleClose = () => {
        handleReset();
        onClose();
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-white/50"
                >
                    {/* Header with green background */}
                    <div className="bg-gradient-to-r from-green-600 to-emerald-700 p-6 text-white relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
                        
                        <div className="relative z-10 flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-3">
                                <Building size={28} />
                            </div>
                            <h2 className="text-2xl font-bold mb-1">Employee Registration</h2>
                            <p className="text-green-100 text-sm">
                                Join our learning platform
                            </p>
                        </div>
                    </div>

                    {/* Content with improved structure */}
                    <div className="p-6">
                        {!success ? (
                            <div className="space-y-5">
                                {/* Introduction */}
                                <div className="text-center mb-2">
                                    <p className="text-gray-600 text-sm">
                                        Please provide your details to create an account
                                    </p>
                                </div>

                                {/* Registration Form */}
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Name Field */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <User className="mr-2 text-green-500" size={18} />
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="Enter your full name"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all bg-gray-50/50"
                                            required
                                            disabled={loading}
                                        />
                                    </div>

                                    {/* Register Number Field */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <IdCard className="mr-2 text-green-500" size={18} />
                                            Register Number
                                        </label>
                                        <input
                                            type="text"
                                            name="registerNumber"
                                            value={formData.registerNumber}
                                            onChange={handleInputChange}
                                            placeholder="Enter your register number"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all bg-gray-50/50"
                                            required
                                            disabled={loading}
                                        />
                                    </div>

                                    {/* Error Message */}
                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center bg-red-50/80"
                                        >
                                            <AlertCircle className="mr-2 flex-shrink-0" size={16} />
                                            <span className="text-sm">{error}</span>
                                        </motion.div>
                                    )}

                                    {/* Submit Button */}
                                    <Button
                                        type="submit"
                                        disabled={loading || !formData.name.trim() || !formData.registerNumber.trim()}
                                        variant="primary"
                                        size="lg"
                                        className="w-full flex items-center justify-center mt-2"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="animate-spin mr-2" size={20} />
                                                Registering...
                                            </>
                                        ) : (
                                            'Create Account'
                                        )}
                                    </Button>
                                </form>
                            </div>
                        ) : (
                            // Success State
                            <div className="space-y-6">
                                {/* Success Icon */}
                                <div className="text-center">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
                                    >
                                        <CheckCircle className="text-green-600" size={40} />
                                    </motion.div>
                                    
                                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                                        Account Created!
                                    </h3>
                                    <p className="text-gray-600">
                                        Your registration was successful
                                    </p>
                                </div>

                                {/* Account Details Card */}
                                <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                                    <h4 className="font-semibold text-gray-700 mb-4 text-center">Account Details</h4>
                                    
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                                            <div className="flex items-center">
                                                <User className="text-gray-500 mr-2" size={16} />
                                                <span className="text-gray-600">Name</span>
                                            </div>
                                            <span className="font-medium">{success.name}</span>
                                        </div>
                                        
                                        <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                                            <div className="flex items-center">
                                                <IdCard className="text-gray-500 mr-2" size={16} />
                                                <span className="text-gray-600">Register Number</span>
                                            </div>
                                            <span className="font-medium">{success.registerNumber}</span>
                                        </div>
                                        
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center">
                                                <Key className="text-gray-500 mr-2" size={16} />
                                                <span className="text-gray-600">Employee ID</span>
                                            </div>
                                            <span className="font-medium text-green-600">{success.workerId}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Password Information */}
                                {showPassword && (
                                    <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                                        <h4 className="font-semibold text-green-800 mb-3 flex items-center">
                                            <Key className="mr-2" size={18} />
                                            Login Credentials
                                        </h4>
                                        <p className="text-green-700 text-sm mb-3">
                                            Your initial password is your Register Number:
                                        </p>
                                        <div className="font-mono bg-white text-green-800 px-4 py-3 rounded-xl text-center font-medium border border-green-200">
                                            {success.registerNumber}
                                        </div>
                                        <p className="text-xs text-green-600 mt-2 text-center">
                                            You can change your password after first login
                                        </p>
                                    </div>
                                )}

                                {/* Action Button */}
                                <Button
                                    onClick={handleClose}
                                    variant="primary"
                                    size="lg"
                                    className="w-full"
                                >
                                    Continue to Login
                                </Button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default EmployeeSelfRegistrationModal;