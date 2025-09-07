import React, { useState, useEffect } from 'react';
import {
  X,
  XCircle,
  AlertTriangle,
  MessageSquare,
  Send,
  Loader2
} from 'lucide-react';
import { User as UserType, Solution, CodeSubmission } from '../types';
import { rejectSolution } from '../services/codeSubmissionService';

interface SolutionRejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  solution: Solution;
  submission: CodeSubmission;
  user: UserType;
  onRejectSolution: (solutionId: string, comment?: string) => void;
}

const SolutionRejectModal: React.FC<SolutionRejectModalProps> = ({
  isOpen,
  onClose,
  solution,
  submission,
  user,
  onRejectSolution
}) => {
  const [comment, setComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);

  useEffect(() => {
    if (isOpen && !wasOpen) {
      document.body.style.overflow = 'hidden';
      // Reset form when modal opens
      setComment('');
      setIsProcessing(false);
      setWasOpen(true);
    } else if (!isOpen && wasOpen) {
      document.body.style.overflow = 'unset';
      setWasOpen(false);
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isProcessing) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      if (!isOpen) {
        document.body.style.overflow = 'unset';
      }
    };
  }, [isOpen, wasOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const handleReject = async () => {
    setIsProcessing(true);
    
    try {
      // Call the API to reject the solution
      await rejectSolution(
        solution.id,
        comment.trim() || undefined,
        submission.id
      );
      
      // Call the parent's reject function to update UI
      onRejectSolution(solution.id, comment.trim() || undefined);
      
      // Close modal
      onClose();
      
    } catch (error) {
      console.error('Error rejecting solution:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isProcessing) {
      onClose();
    }
  };

  const handleCloseModal = () => {
    if (!isProcessing) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-canvas-default border border-default rounded-2xl w-full max-w-lg relative">
        {/* Loading Overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-canvas-default/90 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-danger animate-spin mx-auto mb-3" />
              <h3 className="text-lg font-bold text-fg-default mb-1">Rejecting Solution...</h3>
              <p className="text-fg-muted text-sm">Please wait</p>
            </div>
          </div>
        )}

        {/* Close button */}
        <button 
          onClick={handleCloseModal}
          disabled={isProcessing}
          className="absolute top-4 right-4 text-fg-muted hover:text-danger hover:bg-canvas-subtle rounded-full p-2 transition-all duration-200 z-20 group disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Close modal"
        >
          <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
        </button>

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="w-16 h-16 bg-danger/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-danger" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-fg-default mb-2">Reject Solution</h2>
            <p className="text-fg-muted">
              Decline this solution from {solution.author.username}
            </p>
          </div>

          {/* Solution Info */}
          <div className="bg-canvas-overlay border border-default rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3 mb-3">
              <img
                src={solution.author.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
                alt={solution.author.username}
                className="w-10 h-10 rounded-full border border-default flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-fg-default truncate">{solution.author.username}</h3>
                <p className="text-sm text-fg-muted truncate">{solution.author.rank} • Level {solution.author.level}</p>
              </div>
            </div>
            <p className="text-fg-default text-sm break-words">{solution.description}</p>
          </div>

          {/* Comment Section */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-fg-default mb-2">
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Feedback (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Provide constructive feedback about why this solution doesn't meet your requirements..."
                rows={4}
                className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                maxLength={300}
                disabled={isProcessing}
              />
              <div className="text-xs text-fg-muted mt-1">{comment.length}/300 characters</div>
            </div>
          </div>

          {/* Warning Notice */}
          <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <h4 className="font-medium text-warning mb-1">Before Rejecting</h4>
                <ul className="text-sm text-fg-default space-y-1">
                  <li>• Consider providing constructive feedback to help the contributor improve</li>
                  <li>• The solution author will be notified of the rejection</li>
                  <li>• This action cannot be undone, but they can submit a new solution</li>
                  <li>• Be respectful and professional in your feedback</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end space-y-4 space-y-reverse sm:space-y-0 sm:space-x-4">
            <button
              onClick={handleCloseModal}
              disabled={isProcessing}
              className="px-6 py-3 text-fg-muted hover:text-fg-default transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleReject}
              disabled={isProcessing}
              className="px-6 py-3 bg-danger text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Rejecting...</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>Reject Solution</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolutionRejectModal;