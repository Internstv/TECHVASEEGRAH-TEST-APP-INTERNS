import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth.jsx';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import { FaSpinner, FaLock, FaEnvelope, FaUserShield, FaCheck } from 'react-icons/fa';

function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [shake, setShake] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    // Load saved credentials on component mount
    useEffect(() => {
        setIsMounted(true);
        const savedEmail = localStorage.getItem('adminEmail');
        const savedPassword = localStorage.getItem('adminPassword');
        const savedRememberMe = localStorage.getItem('adminRememberMe') === 'true';
        
        if (savedEmail && savedPassword && savedRememberMe) {
            setEmail(savedEmail);
            setPassword(savedPassword);
            setRememberMe(true);
        }
        
        return () => setIsMounted(false);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const res = await api.post('/auth/admin/login', { email, password });
            
            // Save credentials if "Remember Me" is checked
            if (rememberMe) {
                localStorage.setItem('adminEmail', email);
                localStorage.setItem('adminPassword', password);
                localStorage.setItem('adminRememberMe', 'true');
            } else {
                // Clear saved credentials if unchecked
                localStorage.removeItem('adminEmail');
                localStorage.removeItem('adminPassword');
                localStorage.removeItem('adminRememberMe');
            }
            
            login(res.data, res.data.token);
            setTimeout(() => {
                navigate('/admin');
            }, 100);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
            setShake(true);
            setTimeout(() => setShake(false), 500);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 p-4">
            {/* Animated background elements */}
            <div className={`absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-emerald-200/20 to-transparent rounded-full blur-3xl -translate-x-48 -translate-y-48 ${isMounted ? 'animate-float1' : ''}`}></div>
            <div className={`absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-green-200/20 to-transparent rounded-full blur-3xl translate-x-48 translate-y-48 ${isMounted ? 'animate-float2' : ''}`}></div>
            <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-emerald-300/10 to-teal-300/10 rounded-full blur-3xl ${isMounted ? 'animate-pulse' : ''}`}></div>
            
            <div className={`
                w-full max-w-md px-8 py-10 rounded-3xl shadow-2xl relative flex flex-col items-center
                ${shake ? 'animate-shake' : 'animate-fade-in-up'}
                bg-white/80 backdrop-blur-xl border border-white/30
                transition-all duration-500 ease-out
            `}>
                {/* Decorative elements */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full blur-2xl opacity-30"></div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-r from-teal-400 to-emerald-400 rounded-full blur-2xl opacity-20"></div>
                
                {/* Header Section */}
                <div className="w-full text-center mb-8">
                    {/* Logo */}
                    <div className="relative mx-auto mb-6 w-24 h-24">
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full blur-xl opacity-40 animate-pulse"></div>
                        <div className="relative bg-white rounded-full p-3 shadow-lg border-4 border-white">
                            <FaUserShield className="w-16 h-16 text-emerald-500" />
                        </div>
                    </div>
                    
                    {/* Title */}
                    <h1 className="text-3xl font-extrabold text-gray-800 mb-2 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-green-600">
                        Admin Portal
                    </h1>
                    <p className="text-gray-600 font-medium flex items-center justify-center gap-2">
                        <FaUserShield className="text-emerald-500" />
                        Secure Administrator Access
                    </p>
                </div>
                
                {/* Login Form */}
                <form onSubmit={handleSubmit} className="w-full space-y-6">
                    {/* Input Fields */}
                    <div className="space-y-5">
                        {/* Email Field */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaEnvelope className="h-5 w-5 text-emerald-500 transition-colors duration-300 group-focus-within:text-emerald-600" />
                            </div>
                            <InputField
                                label="Email Address"
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="username"
                                className="pl-10 transition-all duration-300 focus:ring-2 focus:ring-emerald-300 focus:border-emerald-500"
                                style={{ paddingLeft: "40px" }}
                            />
                        </div>
                        
                        {/* Password Field */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaLock className="h-5 w-5 text-emerald-500 transition-colors duration-300 group-focus-within:text-emerald-600" />
                            </div>
                            <InputField
                                label="Password"
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                isPassword
                                autoComplete="current-password"
                                className="pl-10 transition-all duration-300 focus:ring-2 focus:ring-emerald-300 focus:border-emerald-500"
                                style={{ paddingLeft: "40px" }}
                            />
                        </div>
                    </div>
                    
                    {/* Remember Me Section */}
                    <div className="flex items-center pt-2">
                        <div className="flex items-center h-5">
                            <input
                                id="remember-me"
                                name="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="focus:ring-emerald-500 h-4 w-4 text-emerald-600 border-gray-300 rounded"
                            />
                        </div>
                        <div className="ml-3 text-sm">
                            <label htmlFor="remember-me" className="font-medium text-gray-700 flex items-center cursor-pointer">
                                {rememberMe && <FaCheck className="text-emerald-500 mr-1" />}
                                Remember my credentials
                            </label>
                            <p className="text-gray-500 text-xs">Save email and password for next login</p>
                        </div>
                    </div>
                    
                    {/* Error Message */}
                    {error && (
                        <div className="flex items-center gap-3 text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 text-sm font-medium animate-fade-in">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                            <span>{error}</span>
                        </div>
                    )}
                    
                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={loading}
                        variant="primary"
                        size="xl"
                        className="w-full mt-4 text-xl font-bold shadow-lg transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-green-300 focus:ring-opacity-70 flex items-center justify-center gap-3 py-4 group"
                    >
                        {loading ? (
                            <>
                                <FaSpinner className="animate-spin" />
                                <span>Authenticating...</span>
                            </>
                        ) : (
                            <>
                                <span>Sign In</span>
                                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </>
                        )}
                    </Button>
                </form>
                
                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-500 flex items-center justify-center gap-2">
                        <span className="w-8 h-px bg-gray-300"></span>
                        <span>Secure Login Portal</span>
                        <span className="w-8 h-px bg-gray-300"></span>
                    </p>
                </div>
            </div>
            
            <style>{`
                @keyframes float1 {
                    0% { transform: translate(-48px, -48px); }
                    50% { transform: translate(-60px, -60px); }
                    100% { transform: translate(-48px, -48px); }
                }
                @keyframes float2 {
                    0% { transform: translate(48px, 48px); }
                    50% { transform: translate(60px, 60px); }
                    100% { transform: translate(48px, 48px); }
                }
                @keyframes shake {
                    10%, 90% { transform: translateX(-1px); }
                    20%, 80% { transform: translateX(2px); }
                    30%, 50%, 70% { transform: translateX(-4px); }
                    40%, 60% { transform: translateX(4px); }
                }
                @keyframes fade-in-up {
                    0% { opacity: 0; transform: translateY(20px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes fade-in {
                    0% { opacity: 0; }
                    100% { opacity: 1; }
                }
                .animate-float1 { animation: float1 6s ease-in-out infinite; }
                .animate-float2 { animation: float2 8s ease-in-out infinite; }
                .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
                .animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
}

export default AdminLogin;