import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Mail, Lock, Eye, EyeOff, User, Building } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

export const LoginForm: React.FC = () => {
  const { login, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    if (isSignUp) {
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        setIsLoading(false);
        return;
      }
      const { error: signUpError } = await signUp(name, companyName, email, password);
      if (signUpError) {
        setError(signUpError.message);
      } else {
        setMessage('Registration successful! Please check your email to verify your account.');
        // Consider redirecting or clearing form after a delay
      }
    } else {
      const { error: loginError } = await login(email, password);
      if (loginError) {
        setError(loginError.message);
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">SmartPOS.IA</h1>
              <p className="text-sm text-gray-400">Multi-Store SaaS</p>
            </div>
          </div>
          <p className="text-gray-400">{isSignUp ? 'Create your company account' : 'Sign in to your account'}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card glow className="mb-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {isSignUp && (
                <>
                  <Input
                    label="Your Name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    icon={<User className="w-4 h-4" />}
                    required
                  />
                  <Input
                    label="Company Name"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter your company name"
                    icon={<Building className="w-4 h-4" />}
                    required
                  />
                </>
              )}
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                icon={<Mail className="w-4 h-4" />}
                required
              />
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-8 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {error && <div className="text-red-400 text-sm text-center p-2 bg-red-900/20 rounded">{error}</div>}
              {message && <div className="text-green-400 text-sm text-center p-2 bg-green-900/20 rounded">{message}</div>}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                glow
                loading={isLoading}
                className="w-full"
              >
                {isSignUp ? 'Sign Up' : 'Sign In'}
              </Button>
            </form>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-8 text-sm text-gray-400"
        >
          <p>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setMessage('');
              }}
              className="font-medium text-primary-400 hover:text-primary-300 ml-1"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </Button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};
