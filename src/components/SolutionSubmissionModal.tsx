import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Code,
  Send,
  AlertTriangle,
  CheckCircle,
  FileText,
  Eye,
  Clock,
  Trophy,
  Target,
  Info,
  Lightbulb,
  Zap,
  Shield
} from 'lucide-react';
import { User, CodeSubmission } from '../types';
import SolutionSuccessModal from './SolutionSuccessModal';
import CodeEditor from './CodeEditor';

interface SolutionSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  submission: CodeSubmission;
  user: User;
  onSubmitSolution: (solution: any) => void;
}

const SolutionSubmissionModal: React.FC<SolutionSubmissionModalProps> = ({
  isOpen,
  onClose,
  submission,
  user,
  onSubmitSolution
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [solutionData, setSolutionData] = useState({
    code: '',
    description: '',
    explanation: '',
    testCases: '',
    improvements: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRead, setHasRead] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Only reset if we're opening fresh (not if already open)
      if (currentStep === 1 && !solutionData.code) {
        setSolutionData({
          code: '',
          description: '',
          explanation: '',
          testCases: '',
          improvements: ''
        });
        setCurrentStep(1);
        setHasRead(false);
        setAgreedToTerms(false);
        setIsSubmitting(false);
        setShowSuccessModal(false);
      }
    } else {
      document.body.style.overflow = 'unset';
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, isSubmitting, onClose, currentStep, solutionData.code]);

  if (!isOpen && !showSuccessModal) return null;

  const handleInputChange = (field: string, value: string) => {
    setSolutionData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return solutionData.code.trim() !== '' && solutionData.code.length >= 10;
      case 2:
        return solutionData.description.trim() !== '' && 
               solutionData.explanation.trim() !== '' &&
               solutionData.description.length >= 20 &&
               solutionData.explanation.length >= 50;
      case 3:
        return hasRead && agreedToTerms;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1 && !isSubmitting) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(3) || isSubmitting) return;

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const solution = {
        id: Date.now().toString(),
        author: user,
        code: solutionData.code,
        description: solutionData.description,
        explanation: solutionData.explanation,
        votes: 0,
        status: 'pending',
        createdAt: new Date().toISOString(),
        submittedAt: new Date().toISOString(),
        isEditable: false,
        submissionId: submission.id,
        testCases: solutionData.testCases,
        improvements: solutionData.improvements
      };

      // Call the parent's onSubmitSolution
      onSubmitSolution(solution);
      
      // Reset form after successful submission
      setSolutionData({
        code: '',
        description: '',
        explanation: '',
        testCases: '',
        improvements: ''
      });
      setCurrentStep(1);
      setHasRead(false);
      setAgreedToTerms(false);
      
      // Close this modal first
      onClose();
      
      // Small delay to ensure modal closes, then show success modal
      setTimeout(() => {
        setShowSuccessModal(true);
      }, 100);
      
    } catch (error) {
      console.error('Error submitting solution:', error);
      // Could show an error modal here instead of alert
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      // Reset form when closing
      setSolutionData({
        code: '',
        description: '',
        explanation: '',
        testCases: '',
        improvements: ''
      });
      setCurrentStep(1);
      setHasRead(false);
      setAgreedToTerms(false);
      setShowSuccessModal(false);
      onClose();
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
  };

  // Utility function to get difficulty color classes
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'bg-success/10 text-success border-success/30';
      case 'medium':
        return 'bg-warning/10 text-warning border-warning/30';
      case 'hard':
        return 'bg-danger/10 text-danger border-danger/30';
      case 'nightmare':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/30';
      default:
        return 'bg-canvas-subtle text-fg-muted border-default';
    }
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {[1, 2, 3].map((step) => (
        <div key={step} className="flex items-center">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${
            step === currentStep ? 'bg-success text-white' :
            step < currentStep ? 'bg-success/20 text-success border border-success' :
            'bg-canvas-subtle text-fg-muted border border-default'
          }`}>
            {step < currentStep ? <CheckCircle className="w-5 h-5" /> : step}
          </div>
          {step < 3 && (
            <div className={`w-12 h-1 mx-2 transition-colors ${
              step < currentStep ? 'bg-success' : 'bg-border-default'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <>
      {/* Main Submission Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleBackdropClick}
        >
          <div className="bg-canvas-default border border-default rounded-2xl w-full max-w-5xl max-h-[95vh] overflow-y-auto relative">
            {/* Loading Overlay */}
            {isSubmitting && (
              <div className="absolute inset-0 bg-canvas-default/90 backdrop-blur-sm z-10 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin w-12 h-12 border-4 border-success border-t-transparent rounded-full mx-auto mb-4"></div>
                  <h3 className="text-xl font-bold text-fg-default mb-2">Submitting Solution...</h3>
                  <p className="text-fg-muted">Please wait while we process your submission</p>
                </div>
              </div>
            )}

            {/* Close button */}
            <button 
              onClick={handleClose}
              disabled={isSubmitting}
              className="absolute top-4 right-4 text-fg-muted hover:text-danger hover:bg-canvas-subtle rounded-full p-2 transition-all duration-200 z-20 group disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Close modal"
            >
              <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
            </button>

            <div className="p-6 sm:p-8">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <Trophy className="w-8 h-8 text-warning" />
                  <h2 className="text-2xl sm:text-3xl font-bold text-fg-default">Submit Your Solution</h2>
                </div>
                <p className="text-fg-muted text-base sm:text-lg">
                  Help fix "{submission.title}" and earn the bounty
                </p>
              </div>

              {/* Submission Info */}
              <div className="bg-canvas-overlay border border-default rounded-lg p-4 sm:p-6 mb-8">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-1 text-success font-bold text-xl sm:text-2xl mb-1">
                      <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
                      <span>${submission.bounty}</span>
                    </div>
                    <div className="text-xs text-fg-muted">Bounty Reward</div>
                  </div>
                  <div className="text-center">
                    <div className="text-base sm:text-lg font-bold text-fg-default mb-1">{submission.language}</div>
                    <div className="text-xs text-fg-muted">Language</div>
                  </div>
                  <div className="text-center">
                    <div className={`inline-block px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium border ${getDifficultyColor(submission.difficulty)}`}>
                      {submission.difficulty.toUpperCase()}
                    </div>
                    <div className="text-xs text-fg-muted mt-1">Difficulty level</div>
                  </div>
                  <div className="text-center">
                    <div className="text-base sm:text-lg font-bold text-fg-default mb-1">{submission.solutions.length}</div>
                    <div className="text-xs text-fg-muted">Solutions Submitted</div>
                  </div>
                </div>
              </div>

              <StepIndicator />

              {/* Step 1: Code Solution */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold mb-2 text-fg-default">Your Code Solution</h3>
                    <p className="text-fg-muted">Provide your fixed version of the code</p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-fg-default">
                        <Code className="w-4 h-4 inline mr-2" />
                        Solution Code *
                      </label>
                      <div className="text-xs text-fg-muted">
                        Language: <span className="text-success">{submission.language}</span>
                      </div>
                    </div>

                    <CodeEditor
                      code={solutionData.code}
                      language={submission.language}
                      onChange={(code) => handleInputChange('code', code)}
                      placeholder="// Enter your fixed code here..."
                      lineCount={15}
                      showCopyButton={false}
                      showDownloadButton={false}
                      showFullscreenButton={false}
                    />
                  </div>

                  {/* Step 1 Tips */}
                  <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <Lightbulb className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-accent mb-1">Code Quality Tips</h4>
                        <ul className="text-sm text-fg-default space-y-1">
                          <li>• Make sure your code actually fixes the reported issue</li>
                          <li>• Test your solution thoroughly before submitting</li>
                          <li>• Keep your code clean and well-formatted</li>
                          <li>• Add comments to explain complex logic</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Description and Explanation */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold mb-2 text-fg-default">Explain Your Solution</h3>
                    <p className="text-fg-muted">Help others understand your approach and changes</p>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-fg-default mb-2">
                        <FileText className="w-4 h-4 inline mr-2" />
                        Solution Summary *
                      </label>
                      <textarea
                        value={solutionData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder="Briefly describe what you fixed and how..."
                        rows={3}
                        className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                      />
                      <div className={`text-xs mt-1 ${solutionData.description.length >= 20 ? 'text-success' : 'text-warning'}`}>
                        {solutionData.description.length}/500 characters (minimum 20)
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-fg-default mb-2">
                        <Lightbulb className="w-4 h-4 inline mr-2" />
                        Detailed Explanation *
                      </label>
                      <textarea
                        value={solutionData.explanation}
                        onChange={(e) => handleInputChange('explanation', e.target.value)}
                        placeholder="Explain the problem, your approach, and why your solution works..."
                        rows={6}
                        className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                      />
                      <div className={`text-xs mt-1 ${solutionData.explanation.length >= 50 ? 'text-success' : 'text-warning'}`}>
                        {solutionData.explanation.length}/1000 characters (minimum 50)
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-fg-default mb-2">
                        <Target className="w-4 h-4 inline mr-2" />
                        Test Cases (Optional)
                      </label>
                      <textarea
                        value={solutionData.testCases}
                        onChange={(e) => handleInputChange('testCases', e.target.value)}
                        placeholder="Provide test cases or examples that demonstrate your solution works..."
                        rows={4}
                        className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-fg-default mb-2">
                        <Zap className="w-4 h-4 inline mr-2" />
                        Additional Improvements (Optional)
                      </label>
                      <textarea
                        value={solutionData.improvements}
                        onChange={(e) => handleInputChange('improvements', e.target.value)}
                        placeholder="Suggest any additional improvements or optimizations..."
                        rows={3}
                        className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* Step 2 Tips */}
                  <div className="bg-success/10 border border-success/30 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-success mb-1">Explanation Best Practices</h4>
                        <ul className="text-sm text-fg-default space-y-1">
                          <li>• Clearly identify what was wrong with the original code</li>
                          <li>• Explain your step-by-step approach to fixing it</li>
                          <li>• Mention any edge cases you considered</li>
                          <li>• Describe how your solution improves the code</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Review and Submit */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold mb-2 text-fg-default">Review & Submit</h3>
                    <p className="text-fg-muted">Please review your solution carefully before submitting</p>
                  </div>

                  {/* Solution Preview */}
                  <div className="bg-canvas-overlay border border-default rounded-lg p-4 sm:p-6">
                    <h4 className="text-lg font-bold mb-4 text-fg-default">Solution Preview</h4>
                    
                    <div className="space-y-4">
                      <div>
                        <h5 className="font-medium text-fg-default mb-2">Code Solution:</h5>
                        <CodeEditor
                          code={solutionData.code}
                          language={submission.language}
                          readOnly={true}
                          maxHeight="200px"
                        />
                      </div>

                      <div>
                        <h5 className="font-medium text-fg-default mb-2">Summary:</h5>
                        <div className="text-fg-muted text-sm bg-canvas-inset border border-default rounded p-3 break-words">
                          {solutionData.description}
                        </div>
                      </div>

                      <div>
                        <h5 className="font-medium text-fg-default mb-2">Explanation:</h5>
                        <div className="text-fg-muted text-sm bg-canvas-inset border border-default rounded p-3 whitespace-pre-wrap break-words">
                          {solutionData.explanation}
                        </div>
                      </div>

                      {solutionData.testCases && (
                        <div>
                          <h5 className="font-medium text-fg-default mb-2">Test Cases:</h5>
                          <pre className="text-sm text-success font-mono bg-canvas-inset border border-default rounded p-3 overflow-x-auto whitespace-pre-wrap break-words">
                            {solutionData.testCases}
                          </pre>
                        </div>
                      )}

                      {solutionData.improvements && (
                        <div>
                          <h5 className="font-medium text-fg-default mb-2">Additional Improvements:</h5>
                          <div className="text-fg-muted text-sm bg-canvas-inset border border-default rounded p-3 whitespace-pre-wrap break-words">
                            {solutionData.improvements}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Important Notice */}
                  <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 sm:p-6">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="w-6 h-6 text-warning flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-warning mb-2">Important Notice</h4>
                        <div className="text-sm text-fg-default space-y-2">
                          <p>• <strong>No editing after submission:</strong> Once submitted, you cannot modify your solution</p>
                          <p>• <strong>Review process:</strong> Solutions are reviewed by the community and submission author</p>
                          <p>• <strong>Bounty award:</strong> Only accepted solutions receive the full bounty</p>
                          <p>• <strong>Code quality:</strong> Ensure your code is clean, well-commented, and functional</p>
                          <p>• <strong>Plagiarism:</strong> Original work only - copied solutions will be rejected</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Terms Agreement */}
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        id="hasRead"
                        checked={hasRead}
                        onChange={(e) => setHasRead(e.target.checked)}
                        className="mt-1 rounded border-default bg-canvas-inset text-success focus:ring-success"
                      />
                      <label htmlFor="hasRead" className="text-sm text-fg-default">
                        I have carefully read and understood the submission requirements and cannot edit my solution after submission
                      </label>
                    </div>

                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        id="agreedToTerms"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="mt-1 rounded border-default bg-canvas-inset text-success focus:ring-success"
                      />
                      <label htmlFor="agreedToTerms" className="text-sm text-fg-default">
                        I confirm this is my original work and agree to the platform's terms and conditions
                      </label>
                    </div>
                  </div>

                  {/* Final Submission Info */}
                  <div className="bg-success/10 border border-success/30 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-success mb-1">Ready to Submit</h4>
                        <p className="text-sm text-fg-default">
                          Your solution will be submitted for review. You'll be notified of any updates.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex flex-col sm:flex-row items-center justify-between mt-8 pt-6 border-t border-default gap-4 sm:gap-0">
                <div className="flex items-center space-x-4 w-full sm:w-auto">
                  {currentStep > 1 && (
                    <button
                      onClick={prevStep}
                      disabled={isSubmitting}
                      className="px-4 sm:px-6 py-3 bg-canvas-subtle border border-default text-fg-default rounded-lg hover:border-border-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                    >
                      Previous
                    </button>
                  )}
                  <button
                    onClick={handleClose}
                    disabled={isSubmitting}
                    className="px-4 sm:px-6 py-3 text-fg-muted hover:text-danger transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>

                <div className="w-full sm:w-auto">
                  {currentStep < 3 ? (
                    <button
                      onClick={nextStep}
                      disabled={!validateStep(currentStep) || isSubmitting}
                      className={`px-6 sm:px-8 py-3 rounded-lg font-bold transition-colors flex items-center justify-center space-x-2 w-full sm:w-auto ${
                        validateStep(currentStep) && !isSubmitting
                          ? 'bg-success text-white hover:opacity-90'
                          : 'bg-canvas-subtle text-fg-muted cursor-not-allowed'
                      }`}
                    >
                      <span>Next Step</span>
                      <Target className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={!validateStep(3) || isSubmitting}
                      className={`px-6 sm:px-8 py-3 rounded-lg font-bold transition-colors flex items-center justify-center space-x-2 w-full sm:w-auto ${
                        validateStep(3) && !isSubmitting
                          ? 'bg-success text-white hover:opacity-90'
                          : 'bg-canvas-subtle text-fg-muted cursor-not-allowed'
                      }`}
                    >
                      <Send className="w-5 h-5" />
                      <span>Submit Solution</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal - Rendered independently */}
      <SolutionSuccessModal
        isOpen={showSuccessModal}
        onClose={handleSuccessModalClose}
        submission={submission}
        user={user}
      />
    </>
  );
};

export default SolutionSubmissionModal;