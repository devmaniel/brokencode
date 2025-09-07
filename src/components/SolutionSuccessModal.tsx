import React, { useEffect } from 'react';
import {
  CheckCircle,
  Trophy,
  Clock,
  User,
  MessageSquare,
  Bell,
  X,
  Sparkles,
  Target,
  Award
} from 'lucide-react';
import { User as UserType, CodeSubmission } from '../types';

interface SolutionSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  submission: CodeSubmission;
  user: UserType;
}

const SolutionSuccessModal: React.FC<SolutionSuccessModalProps> = ({
  isOpen,
  onClose,
  submission,
  user
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      
      // Auto-close after 8 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 8000);

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = 'unset';
      };
    } else {
      document.body.style.overflow = 'unset';
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-canvas-default border border-success/30 rounded-2xl w-full max-w-sm sm:max-w-md md:max-w-lg relative overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-success/5 via-transparent to-accent/5 animate-pulse"></div>
        
        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 text-fg-muted hover:text-danger hover:bg-canvas-subtle rounded-full p-2 transition-all duration-200 z-20 group"
          aria-label="Close modal"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-90 transition-transform duration-200" />
        </button>

        <div className="p-4 sm:p-6 md:p-8 relative z-10">
          {/* Success Icon */}
          <div className="text-center mb-4 sm:mb-6">
            <div className="relative inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-success/20 rounded-full mb-3 sm:mb-4">
              <CheckCircle className="w-8 h-8 sm:w-12 sm:h-12 text-success animate-pulse" />
              <div className="absolute inset-0 bg-success/20 rounded-full animate-ping"></div>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-fg-default mb-2">
              Solution Submitted Successfully! 🎉
            </h2>
            <p className="text-fg-muted text-sm sm:text-base md:text-lg">
              Thank you for contributing to the community
            </p>
          </div>

          {/* Submission Details */}
          <div className="bg-canvas-overlay border border-default rounded-lg p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
            <div className="flex items-center space-x-2 sm:space-x-3 mb-3 sm:mb-4">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-warning" />
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-fg-default text-sm sm:text-base truncate">{submission.title}</h3>
                <p className="text-xs sm:text-sm text-fg-muted">Bounty: ${submission.bounty}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 sm:gap-4 text-center">
              <div className="bg-canvas-inset rounded-lg p-2 sm:p-3">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-accent mx-auto mb-1" />
                <div className="text-xs sm:text-sm font-medium text-fg-default">{submission.author.username}</div>
                <div className="text-xs text-fg-muted">Will review your solution</div>
              </div>
              <div className="bg-canvas-inset rounded-lg p-2 sm:p-3">
                <Target className="w-4 h-4 sm:w-5 sm:h-5 text-success mx-auto mb-1" />
                <div className="text-xs sm:text-sm font-medium text-fg-default capitalize">{submission.difficulty}</div>
                <div className="text-xs text-fg-muted">Difficulty level</div>
              </div>
            </div>
          </div>

          {/* What happens next */}
          <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
            <h3 className="text-base sm:text-lg font-bold text-fg-default flex items-center space-x-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              <span>What happens next?</span>
            </h3>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-start space-x-2 sm:space-x-3 p-2 sm:p-3 bg-canvas-overlay rounded-lg">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-accent">1</span>
                </div>
                <div className="min-w-0">
                  <h4 className="font-medium text-fg-default text-sm sm:text-base">Review Process</h4>
                  <p className="text-xs sm:text-sm text-fg-muted">
                    <strong>{submission.author.username}</strong> will review your solution and provide feedback
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2 sm:space-x-3 p-2 sm:p-3 bg-canvas-overlay rounded-lg">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-warning/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-warning">2</span>
                </div>
                <div className="min-w-0">
                  <h4 className="font-medium text-fg-default text-sm sm:text-base">Community Voting</h4>
                  <p className="text-xs sm:text-sm text-fg-muted">
                    Other developers can vote on your solution's quality and approach
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2 sm:space-x-3 p-2 sm:p-3 bg-canvas-overlay rounded-lg">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-success/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-success">3</span>
                </div>
                <div className="min-w-0">
                  <h4 className="font-medium text-fg-default text-sm sm:text-base">Bounty Award</h4>
                  <p className="text-xs sm:text-sm text-fg-muted">
                    If accepted, you'll receive the full <strong>${submission.bounty}</strong> bounty!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications info */}
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex items-start space-x-2 sm:space-x-3">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-accent flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h4 className="font-medium text-accent mb-1 text-sm sm:text-base">Stay Updated</h4>
                <p className="text-xs sm:text-sm text-fg-default">
                  We'll notify you via email and in-app notifications when there are updates on your solution.
                  You can track the progress in your dashboard.
                </p>
              </div>
            </div>
          </div>

          {/* Thank you message */}
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 sm:space-x-2 text-success mb-2 sm:mb-3">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-bold text-sm sm:text-base">Thank you for making the code world better!</span>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <p className="text-xs sm:text-sm text-fg-muted mb-3 sm:mb-4">
              Your contribution helps other developers learn and grow. 
              Every solution makes our community stronger.
            </p>
            
            <button
              onClick={onClose}
              className="bg-success text-white px-4 sm:px-6 md:px-8 py-2 sm:py-3 rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center space-x-2 mx-auto text-sm sm:text-base"
            >
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Continue Hunting</span>
            </button>
          </div>

          {/* Auto-close indicator */}
          <div className="mt-4 sm:mt-6 text-center">
            <p className="text-xs text-fg-subtle">
              This window will close automatically in a few seconds
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolutionSuccessModal;