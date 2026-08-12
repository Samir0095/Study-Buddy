import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const { login, register } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [validationError, setValidationError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError('');
    setSubmitError('');
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setValidationError('Email and Password are required.');
      return false;
    }
    if (!isLoginMode) {
      if (!formData.name) {
        setValidationError('Name is required.');
        return false;
      }
      if (formData.password.length < 6) {
        setValidationError('Password must be at least 6 characters.');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setValidationError('Passwords do not match.');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      if (isLoginMode) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.name, formData.email, formData.password);
      }
    } catch (err) {
      setSubmitError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card glass-panel glass-panel--glow">
        <div className="login-header">
          <span className="login-logo-icon">🚀</span>
          <h2>Study Buddy</h2>
          <p className="text-muted">
            {isLoginMode ? 'Welcome back! Let\'s crush your studies.' : 'Get started by creating your account.'}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {validationError && (
            <div className="form-alert form-alert--error">{validationError}</div>
          )}
          {submitError && (
            <div className="form-alert form-alert--error">{submitError}</div>
          )}

          {!isLoginMode && (
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <input
                className="form-input"
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter your name"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              className="form-input"
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="you@university.edu"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              className="form-input"
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••••"
              required
            />
          </div>

          {!isLoginMode && (
            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
              <input
                className="form-input"
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="••••••••••"
                required
              />
            </div>
          )}

          <button className="btn btn--primary login-submit-btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Processing...' : isLoginMode ? 'Sign In 🔑' : 'Create Account ✨'}
          </button>
        </form>

        <div className="login-toggle">
          <span>
            {isLoginMode ? 'New to Study Buddy?' : 'Already have an account?'}
          </span>
          <button
            className="login-toggle-btn"
            onClick={() => {
              setIsLoginMode((prev) => !prev);
              setValidationError('');
              setSubmitError('');
            }}
          >
            {isLoginMode ? 'Register here' : 'Login here'}
          </button>
        </div>
      </div>
    </div>
  );
};
