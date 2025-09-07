import React, { useState, useEffect, useRef } from 'react';
import {
  Bug,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  Github,
  Mail,
  Lock,
  User,
  X,
  Shield,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Terminal
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login' | 'signup';
  onSwitchMode: (mode: 'login' | 'signup') => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (username: string, email: string, password: string) => Promise<void>;
  loading: boolean;
  error: string | null;
  onClearError: () => void;
}

const GlitchText = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <span className="absolute top-0 left-0 animate-pulse text-danger opacity-30" style={{ animationDelay: '0.1s' }}>
        {children}
      </span>
      <span className="absolute top-0 left-0 animate-pulse text-success opacity-20" style={{ animationDelay: '0.2s' }}>
        {children}
      </span>
    </span>
  );
};

const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  mode,
  onSwitchMode,
  onLogin,
  onSignup,
  loading,
  error,
  onClearError
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [fieldErrors, setFieldErrors] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [authError, setAuthError] = useState(false);
  
  // Use refs to preserve form data between renders
  const formDataRef = useRef(formData);
  formDataRef.current = formData;

  useEffect(() => {
    if (isOpen) {
      const interval = setInterval(() => {
        setGlitchActive(true);
        setTimeout(() => setGlitchActive(false), 150);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  // Handle escape key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !loading) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, loading, onClose]);

  // Handle authentication errors - mark email and password fields as invalid
  useEffect(() => {
    if (error && (
      error.toLowerCase().includes('invalid') || 
      error.toLowerCase().includes('credentials') ||
      error.toLowerCase().includes('password') ||
      error.toLowerCase().includes('email')
    )) {
      setAuthError(true);
      if (mode === 'login') {
        setFieldErrors(prev => ({
          ...prev,
          email: 'Invalid email or password',
          password: 'Invalid email or password'
        }));
      }
    } else {
      setAuthError(false);
    }
  }, [error, mode]);

  // Clear errors when switching modes but preserve form data
  useEffect(() => {
    onClearError();
    setFieldErrors({
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
    setFormSubmitted(false);
    setAuthError(false);
  }, [mode, onClearError]);

  // Only reset form data when modal is closed and reopened
  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal is closed
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
      setFieldErrors({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
      setFormSubmitted(false);
      setAuthError(false);
      onClearError();
    }
  }, [isOpen, onClearError]);

  if (!isOpen) return null;

  const validateField = (field: string, value: string) => {
    let error = '';
    
    switch (field) {
      case 'username':
        if (mode === 'signup') {
          if (!value.trim()) {
            error = 'Username is required';
          } else if (value.length < 3) {
            error = 'Username must be at least 3 characters';
          } else if (value.length > 20) {
            error = 'Username must be less than 20 characters';
          } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
            error = 'Username can only contain letters, numbers, and underscores';
          }
        }
        break;
      case 'email':
        if (!value.trim()) {
          error = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Please enter a valid email address';
        }
        break;
      case 'password':
        if (!value.trim()) {
          error = 'Password is required';
        } else if (mode === 'signup') {
          if (value.length < 8) {
            error = 'Password must be at least 8 characters';
          } else if (!/(?=.*[a-z])/.test(value)) {
            error = 'Password must contain a lowercase letter';
          } else if (!/(?=.*[A-Z])/.test(value)) {
            error = 'Password must contain an uppercase letter';
          } else if (!/(?=.*\d)/.test(value)) {
            error = 'Password must contain a number';
          } else if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(value)) {
            error = 'Password must contain a special character';
          }
        }
        break;
      case 'confirmPassword':
        if (mode === 'signup') {
          if (!value.trim()) {
            error = 'Please confirm your password';
          } else if (value !== formData.password) {
            error = 'Passwords do not match';
          }
        }
        break;
    }
    
    setFieldErrors(prev => ({ ...prev, [field]: error }));
    return error === '';
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (fieldErrors[name as keyof typeof fieldErrors]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Clear auth error state when user starts typing
    if (authError) {
      setAuthError(false);
    }
    
    // Clear global error when user starts typing
    if (error) {
      onClearError();
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Don't validate on blur if there's an auth error to avoid overriding the auth error message
    if (!authError) {
      validateField(name, value);
    }
  };

  const isFormValid = () => {
    const requiredFields = mode === 'signup' 
      ? ['username', 'email', 'password', 'confirmPassword']
      : ['email', 'password'];
    
    // Check if all required fields are filled
    const allFieldsFilled = requiredFields.every(field => 
      formData[field as keyof typeof formData].trim() !== ''
    );
    
    // Check if there are no field errors (excluding auth errors)
    const noFieldErrors = requiredFields.every(field => {
      const fieldError = fieldErrors[field as keyof typeof fieldErrors];
      // Allow form submission if the only error is an auth error (user can retry)
      if (authError && (field === 'email' || field === 'password') && 
          fieldError && fieldError.toLowerCase().includes('invalid')) {
        return true;
      }
      return fieldError === '';
    });
    
    return allFieldsFilled && noFieldErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (loading || isSubmitting) return;
    
    // Clear auth error state when attempting new submission
    setAuthError(false);
    
    // Validate all fields (but skip validation if retrying after auth error)
    const requiredFields = mode === 'signup' 
      ? ['username', 'email', 'password', 'confirmPassword']
      : ['email', 'password'];
    
    if (!authError) {
      let hasErrors = false;
      requiredFields.forEach(field => {
        const isValid = validateField(field, formData[field as keyof typeof formData]);
        if (!isValid) hasErrors = true;
      });
      
      if (hasErrors) return;
    }
    
    setIsSubmitting(true);
    setFormSubmitted(true);
    
    try {
      if (mode === 'login') {
        await onLogin(formData.email, formData.password);
      } else {
        await onSignup(formData.username, formData.email, formData.password);
      }
      onClose();
    } catch (err) {
      // Error is handled by the auth hook
      console.log("Auth error caught:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !loading && !isSubmitting) {
      onClose();
    }
  };

  const handleCloseClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!loading && !isSubmitting) {
      onClose();
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/(?=.*[a-z])/.test(password)) strength++;
    if (/(?=.*[A-Z])/.test(password)) strength++;
    if (/(?=.*\d)/.test(password)) strength++;
    if (/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) strength++;
    
    return strength;
  };

  const getPasswordStrengthLabel = (strength: number) => {
    switch (strength) {
      case 0:
      case 1: return { label: 'Very Weak', color: 'text-red-500' };
      case 2: return { label: 'Weak', color: 'text-orange-500' };
      case 3: return { label: 'Fair', color: 'text-yellow-500' };
      case 4: return { label: 'Good', color: 'text-blue-500' };
      case 5: return { label: 'Strong', color: 'text-green-500' };
      default: return { label: '', color: '' };
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const passwordStrengthInfo = getPasswordStrengthLabel(passwordStrength);

  // Check if email or password field has auth error - simplified logic
  const hasEmailAuthError = authError && mode === 'login';
  const hasPasswordAuthError = authError && mode === 'login';

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className={`bg-canvas-default border border-default rounded-2xl max-w-lg w-full relative overflow-hidden shadow-2xl max-h-[95vh] overflow-y-auto`}>
        {/* Glitch overlay */}
        <div className={`absolute inset-0 bg-gradient-to-r from-success/5 to-danger/5 transition-opacity duration-150 pointer-events-none ${glitchActive ? 'opacity-100' : 'opacity-0'}`} />
        
        {/* Enhanced loading overlay with smooth transition */}
        {(loading || isSubmitting) && (
          <div className="absolute inset-0 bg-canvas-default/95 backdrop-blur-md z-20 flex items-center justify-center transition-opacity duration-1200 ease-in-out">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-success mx-auto mb-3" />
              <h3 className="text-lg font-bold text-fg-default mb-1">
                {mode === 'login' ? 'Signing you in...' : 'Creating your account...'}
              </h3>
              <p className="text-fg-muted text-sm">Please wait</p>
            </div>
          </div>
        )}
        
        {/* Close button */}
        <button 
          onClick={handleCloseClick}
          disabled={loading || isSubmitting}
          className="absolute top-4 right-4 text-fg-muted hover:text-danger hover:bg-canvas-subtle rounded-full p-2 transition-all duration-200 z-20 group disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Close modal"
        >
          <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
        </button>

        <div className="p-8 relative z-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Bug className="w-8 h-8 text-danger" />
              <h2 className="text-3xl font-bold text-fg-default">
                <GlitchText className={glitchActive ? 'animate-pulse' : ''}>
                  {mode === 'login' ? 'Access Granted' : 'Join the Chaos'}
                </GlitchText>
              </h2>
            </div>
            <p className="text-fg-muted text-lg">
              {mode === 'login' 
                ? 'Welcome back, code necromancer' 
                : 'Ready to turn bugs into bounties?'
              }
            </p>
          </div>

          {/* Error Alert - Enhanced for login errors */}
          {error && (
            <div className="mb-6 p-5 bg-danger/15 border-2 border-danger/40 rounded-xl">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-6 h-6 text-danger flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-danger mb-2 text-lg">
                    {mode === 'login' ? 'Login Failed' : 'Authentication Error'}
                  </h4>
                  <p className="text-fg-default text-base font-medium mb-2">{error}</p>
                  {authError && mode === 'login' && (
                    <div className="bg-danger/10 border border-danger/30 rounded-lg p-3 mt-3">
                      <p className="text-fg-default text-sm font-medium mb-1">
                        ⚠️ Please check your credentials and try again
                      </p>
                      <p className="text-fg-muted text-xs">
                        Make sure your email and password are correct. If you forgot your password, use the "Forgot password?" link below.
                      </p>
                    </div>
                  )}
                </div>
                <button
                  onClick={onClearError}
                  className="text-danger hover:text-danger/80 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Terminal-style intro */}
          <div className="bg-canvas-inset border border-success/30 rounded-lg p-4 mb-8 text-sm">
            <div className="flex items-center space-x-2 mb-2">
              <Terminal className="w-4 h-4 text-success" />
              <span className="text-success">user@brokecode:~$</span>
            </div>
            <div className="text-success">
              {mode === 'login' ? (
                <>
                  {">"} Authenticating user...
                  <br />
                  {">"} Loading chaos protocols...
                  <br />
                  <span className="text-warning">{">"} Ready for mayhem</span>
                </>
              ) : (
                <>
                  {">"} Initializing new developer...
                  <br />
                  {">"} Preparing bug arsenal...
                  <br />
                  <span className="text-warning">{">"} Welcome to the dark side</span>
                </>
              )}
            </div>
          </div>

          {/* Social Login */}
          <div className="space-y-3 mb-6">
            <button 
              disabled={loading || isSubmitting}
              className="w-full bg-canvas-overlay hover:bg-canvas-subtle border border-default rounded-lg p-3 flex items-center justify-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Github className="w-5 h-5" />
              <span className="text-fg-default">Continue with GitHub</span>
            </button>
            <button 
              disabled={loading || isSubmitting}
              className="w-full bg-danger hover:opacity-90 border border-danger rounded-lg p-3 flex items-center justify-center space-x-2 transition-colors text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Mail className="w-5 h-5" />
              <span>Continue with Google</span>
            </button>
          </div>

          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-1 h-px bg-border-default"></div>
            <span className="text-fg-muted text-sm">or</span>
            <div className="flex-1 h-px bg-border-default"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-fg-default mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  disabled={loading || isSubmitting}
                  className={`w-full bg-canvas-inset border-2 rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    fieldErrors.username 
                      ? 'border-danger focus:border-danger ring-2 ring-danger/20' 
                      : 'border-default focus:border-accent'
                  }`}
                  placeholder="code_wizard_420"
                  required
                />
                {fieldErrors.username && (
                  <p className="mt-2 text-sm text-danger flex items-center space-x-1 font-medium">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{fieldErrors.username}</span>
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-fg-default mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                onBlur={handleBlur}
                disabled={loading || isSubmitting}
                className={`w-full bg-canvas-inset border-2 rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  fieldErrors.email || hasEmailAuthError
                    ? 'border-danger focus:border-danger ring-2 ring-danger/20' 
                    : 'border-default focus:border-accent'
                }`}
                placeholder="your@email.com"
                required
              />
              {(fieldErrors.email || (hasEmailAuthError && error)) && (
                <p className="mt-2 text-sm text-danger flex items-center space-x-1 font-medium">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{fieldErrors.email || error}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-fg-default mb-2">
                <Lock className="w-4 h-4 inline mr-2" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  disabled={loading || isSubmitting}
                  className={`w-full bg-canvas-inset border-2 rounded-lg px-4 py-3 pr-12 text-fg-default placeholder-fg-muted focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed [&::-ms-reveal]:hidden [&::-webkit-textfield-decoration-container]:hidden ${
                    fieldErrors.password || hasPasswordAuthError
                      ? 'border-danger focus:border-danger ring-2 ring-danger/20' 
                      : 'border-default focus:border-accent'
                  }`}
                  placeholder="••••••••"
                  required
                  autoComplete={mode === 'login' ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading || isSubmitting}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-fg-muted hover:text-fg-default transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-2 text-sm text-danger flex items-center space-x-1 font-medium">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{fieldErrors.password}</span>
                </p>
              )}
              {mode === 'signup' && formData.password && !fieldErrors.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-fg-muted">Password strength:</span>
                    <span className={`text-xs font-medium ${passwordStrengthInfo.color}`}>
                      {passwordStrengthInfo.label}
                    </span>
                  </div>
                  <div className="w-full bg-canvas-subtle rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        passwordStrength <= 1 ? 'bg-red-500' :
                        passwordStrength <= 2 ? 'bg-orange-500' :
                        passwordStrength <= 3 ? 'bg-yellow-500' :
                        passwordStrength <= 4 ? 'bg-blue-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${(passwordStrength / 5) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-fg-default mb-2">
                  <Shield className="w-4 h-4 inline mr-2" />
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    disabled={loading || isSubmitting}
                    className={`w-full bg-canvas-inset border-2 rounded-lg px-4 py-3 pr-12 text-fg-default placeholder-fg-muted focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed [&::-ms-reveal]:hidden [&::-webkit-textfield-decoration-container]:hidden ${
                      fieldErrors.confirmPassword 
                        ? 'border-danger focus:border-danger ring-2 ring-danger/20' 
                        : 'border-default focus:border-accent'
                    }`}
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading || isSubmitting}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-fg-muted hover:text-fg-default transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-2 text-sm text-danger flex items-center space-x-1 font-medium">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{fieldErrors.confirmPassword}</span>
                  </p>
                )}
                {formData.confirmPassword && !fieldErrors.confirmPassword && formData.password === formData.confirmPassword && (
                  <p className="mt-2 text-sm text-success flex items-center space-x-1 font-medium">
                    <CheckCircle className="w-4 h-4" />
                    <span>Passwords match</span>
                  </p>
                )}
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center space-x-2 text-fg-muted">
                  <input 
                    type="checkbox" 
                    disabled={loading || isSubmitting}
                    className="rounded border-default bg-canvas-inset text-accent focus:ring-accent disabled:opacity-50 disabled:cursor-not-allowed" 
                  />
                  <span>Remember me</span>
                </label>
                <a href="#" className="text-accent hover:opacity-80 transition-colors">
                  Forgot password?
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={!isFormValid() || loading || isSubmitting}
              className="w-full bg-success hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-success/20 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
            >
              {loading || isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{mode === 'login' ? 'Signing In...' : 'Creating Account...'}</span>
                </>
              ) : (
                <>
                  {mode === 'login' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                  <span>{mode === 'login' ? 'Access System' : 'Join the Chaos'}</span>
                </>
              )}
            </button>
          </form>

          {/* Switch mode */}
          <div className="text-center mt-6 text-sm text-fg-muted">
            {mode === 'login' ? (
              <>
                New to the chaos?{' '}
                <button 
                  onClick={() => onSwitchMode('signup')}
                  disabled={loading || isSubmitting}
                  className="text-accent hover:opacity-80 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create account
                </button>
              </>
            ) : (
              <>
                Already causing mayhem?{' '}
                <button 
                  onClick={() => onSwitchMode('login')}
                  disabled={loading || isSubmitting}
                  className="text-accent hover:opacity-80 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          {/* Terms for signup */}
          {mode === 'signup' && (
            <div className="mt-4 text-xs text-fg-subtle text-center">
              By joining, you agree to our{' '}
              <a href="#" className="text-accent hover:opacity-80">Terms of Chaos</a>
              {' '}and{' '}
              <a href="#" className="text-accent hover:opacity-80">Privacy Policy</a>
              <br />
              <span className="text-danger mt-1 block">
                Warning: May cause excessive debugging and caffeine addiction
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;