import React, { useState } from 'react';
import {
  X,
  Eye,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Trophy,
  Code,
  User,
  Calendar,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
  FileText,
  Target,
  Lightbulb,
  Zap,
  DollarSign,
  Award,
  Star,
  Maximize2,
  Minimize2,
  Copy
} from 'lucide-react';
import { User as UserType, Solution, CodeSubmission } from '../types';
import CodeModal from './CodeModal';

interface SolutionManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  submission: CodeSubmission;
  user: UserType;
  userSolutions: Solution[];
  onSubmitNewSolution: () => void;
  onViewSolution: (solution: Solution) => void;
}

const SolutionManagementModal: React.FC<SolutionManagementModalProps> = ({
  isOpen,
  onClose,
  submission,
  user,
  userSolutions,
  onSubmitNewSolution,
  onViewSolution
}) => {
  const [selectedSolution, setSelectedSolution] = useState<Solution | null>(null);
  const [showFullCode, setShowFullCode] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [currentSolutionForModal, setCurrentSolutionForModal] = useState<Solution | null>(null);
  const [activeTab, setActiveTab] = useState<'code' | 'explanation' | 'testCases' | 'improvements'>('code');

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    // Could show a toast notification here
    console.log('Code copied to clipboard');
  };

  const openCodeModal = (solution: Solution) => {
    setCurrentSolutionForModal(solution);
    setShowCodeModal(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle className="w-5 h-5 text-success" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-danger" />;
      case 'under_review': return <Clock className="w-5 h-5 text-warning" />;
      case 'pending': return <Clock className="w-5 h-5 text-accent" />;
      default: return <AlertTriangle className="w-5 h-5 text-fg-muted" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-success/20 text-success border-success/30';
      case 'rejected': return 'bg-danger/20 text-danger border-danger/30';
      case 'under_review': return 'bg-warning/20 text-warning border-warning/30';
      case 'pending': return 'bg-accent/20 text-accent border-accent/30';
      default: return 'bg-canvas-subtle text-fg-muted border-border-default';
    }
  };

  const getStatusDescription = (status: string) => {
    switch (status) {
      case 'accepted': return 'Your solution has been accepted and you\'ve earned the bounty!';
      case 'rejected': return 'Your solution was not accepted. You can submit a new one.';
      case 'under_review': return 'Your solution is being reviewed by the community.';
      case 'pending': return 'Your solution is waiting for initial review.';
      default: return 'Status unknown';
    }
  };

  const SolutionCard = ({ solution }: { solution: Solution }) => (
    <div className="bg-canvas-overlay border border-default rounded-lg p-6 hover:border-accent/50 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-2">
            {getStatusIcon(solution.status)}
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(solution.status)}`}>
              {solution.status.replace('_', ' ').toUpperCase()}
            </span>
            {solution.bountyAwarded && (
              <div className="flex items-center space-x-1 text-success">
                <Trophy className="w-4 h-4" />
                <span className="font-bold">${solution.bountyAwarded}</span>
              </div>
            )}
          </div>
          <p className="text-fg-muted text-sm mb-3 line-clamp-1">{getStatusDescription(solution.status)}</p>
          <p className="text-fg-default line-clamp-2">{solution.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-fg-muted mb-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Calendar className="w-4 h-4" />
            <span>{new Date(solution.submittedAt).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Code className="w-4 h-4" />
            <span>{solution.code.length} chars</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-xs text-fg-subtle">
          {solution.isEditable ? (
            <span className="text-warning">⚠️ Draft - Can be edited</span>
          ) : (
            <span className="text-fg-muted">🔒 Submitted - Cannot be edited</span>
          )}
        </div>
        <button
          onClick={() => setSelectedSolution(solution)}
          className="flex items-center space-x-2 text-accent hover:text-accent/80 transition-colors"
        >
          <Eye className="w-4 h-4" />
          <span>View Details</span>
        </button>
      </div>
    </div>
  );

  const SolutionDetailView = ({ solution }: { solution: Solution }) => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-fg-default">Solution Details</h3>
        <button
          onClick={() => setSelectedSolution(null)}
          className="text-fg-muted hover:text-danger transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Status Banner */}
      <div className={`p-4 rounded-lg border ${getStatusColor(solution.status)}`}>
        <div className="flex items-center space-x-3">
          {getStatusIcon(solution.status)}
          <div className="flex-1">
            <h4 className="font-bold text-lg">
              {solution.status === 'accepted' && 'Solution Accepted! 🎉'}
              {solution.status === 'rejected' && 'Solution Not Accepted'}
              {solution.status === 'pending' && 'Solution Under Review'}
              {solution.status === 'under_review' && 'Community Review in Progress'}
            </h4>
            <p className="text-sm opacity-90">{getStatusDescription(solution.status)}</p>
          </div>
          {solution.bountyAwarded && (
            <div className="text-right">
              <div className="flex items-center space-x-1 text-success font-bold text-xl">
                <DollarSign className="w-5 h-5" />
                <span>{solution.bountyAwarded}</span>
              </div>
              <div className="text-xs opacity-75">Bounty Earned</div>
            </div>
          )}
        </div>
      </div>

      {/* Creator Comment (for accepted/rejected solutions) */}
      {(solution.status === 'accepted' || solution.status === 'rejected') && solution.creatorComment && (
        <div className="bg-canvas-inset border border-default rounded-lg p-6">
          <div className="flex items-start space-x-4 mb-4">
            <img
              src={submission.author.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
              alt={submission.author.username}
              className="w-10 h-10 rounded-full border border-default"
            />
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h5 className="font-bold text-fg-default">{submission.author.username}</h5>
                <span className="text-xs text-fg-muted">Horror Creator</span>
                <span className="text-xs text-fg-subtle">•</span>
                <span className="text-xs text-fg-subtle">
                  {new Date(solution.reviewedAt || solution.submittedAt).toLocaleDateString()}
                </span>
              </div>
              <div className="bg-canvas-overlay border border-default rounded-lg p-4">
                <h6 className="font-medium text-fg-default mb-2 flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Creator Feedback</span>
                </h6>
                <p className="text-fg-default whitespace-pre-wrap break-words">{solution.creatorComment}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-canvas-inset border border-default rounded-lg p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            {getStatusIcon(solution.status)}
          </div>
          <div className="text-sm font-medium text-fg-default">{solution.status.replace('_', ' ').toUpperCase()}</div>
        </div>
        <div className="bg-canvas-inset border border-default rounded-lg p-4 text-center">
          <div className="text-lg font-bold text-fg-default mb-1">{solution.code.length}</div>
          <div className="text-sm text-fg-muted">Code Length</div>
        </div>
        <div className="bg-canvas-inset border border-default rounded-lg p-4 text-center">
          <div className="text-lg font-bold text-fg-default mb-1">
            {new Date(solution.submittedAt).toLocaleDateString()}
          </div>
          <div className="text-sm text-fg-muted">Submitted</div>
        </div>
      </div>

      {/* Tabs for different sections */}
      <div className="border-b border-default">
        <div className="flex flex-wrap">
          <button
            onClick={() => setActiveTab('code')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'code' 
                ? 'border-accent text-accent' 
                : 'border-transparent text-fg-muted hover:text-fg-default hover:border-border-muted'
            }`}
          >
            Solution Code
          </button>
          <button
            onClick={() => setActiveTab('explanation')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'explanation' 
                ? 'border-accent text-accent' 
                : 'border-transparent text-fg-muted hover:text-fg-default hover:border-border-muted'
            }`}
          >
            Explanation
          </button>
          {solution.testCases && (
            <button
              onClick={() => setActiveTab('testCases')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'testCases' 
                  ? 'border-accent text-accent' 
                  : 'border-transparent text-fg-muted hover:text-fg-default hover:border-border-muted'
              }`}
            >
              Test Cases
            </button>
          )}
          {solution.improvements && (
            <button
              onClick={() => setActiveTab('improvements')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'improvements' 
                  ? 'border-accent text-accent' 
                  : 'border-transparent text-fg-muted hover:text-fg-default hover:border-border-muted'
              }`}
            >
              Improvements
            </button>
          )}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === 'code' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-fg-default flex items-center space-x-2">
                <Code className="w-4 h-4" />
                <span>Solution Code</span>
              </h4>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleCopyCode(solution.code)}
                  className="p-2 text-fg-muted hover:text-accent transition-colors rounded"
                  title="Copy code"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowFullCode(!showFullCode)}
                  className="p-2 text-fg-muted hover:text-accent transition-colors rounded"
                  title={showFullCode ? "Show less" : "Show more"}
                >
                  {showFullCode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => openCodeModal(solution)}
                  className="p-2 text-fg-muted hover:text-accent transition-colors rounded"
                  title="View fullscreen"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-canvas-inset border border-default rounded-lg p-4">
              <pre className={`text-sm text-success font-mono overflow-x-auto ${showFullCode ? 'max-h-96' : 'max-h-40'} overflow-y-auto`}>
                <code>{solution.code}</code>
              </pre>
              {!showFullCode && solution.code.length > 500 && (
                <div className="mt-2 text-center">
                  <button
                    onClick={() => setShowFullCode(true)}
                    className="text-accent hover:text-accent/80 transition-colors text-sm"
                  >
                    Show full code ({solution.code.length} characters)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'explanation' && (
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-fg-default mb-3 flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>Solution Summary</span>
              </h4>
              <div className="bg-canvas-inset border border-default rounded-lg p-4">
                <div className="text-fg-default break-words">
                  {solution.description}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-fg-default mb-3 flex items-center space-x-2">
                <Lightbulb className="w-4 h-4" />
                <span>Detailed Explanation</span>
              </h4>
              <div className="bg-canvas-inset border border-default rounded-lg p-4">
                <div className="text-fg-default whitespace-pre-wrap break-words">
                  {solution.explanation}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'testCases' && solution.testCases && (
          <div>
            <h4 className="font-medium text-fg-default mb-3 flex items-center space-x-2">
              <Target className="w-4 h-4" />
              <span>Test Cases</span>
            </h4>
            <div className="bg-canvas-inset border border-default rounded-lg p-4">
              <pre className="text-sm text-success font-mono overflow-x-auto whitespace-pre-wrap break-words">
                {solution.testCases}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'improvements' && solution.improvements && (
          <div>
            <h4 className="font-medium text-fg-default mb-3 flex items-center space-x-2">
              <Zap className="w-4 h-4" />
              <span>Additional Improvements</span>
            </h4>
            <div className="bg-canvas-inset border border-default rounded-lg p-4">
              <div className="text-fg-default whitespace-pre-wrap break-words">
                {solution.improvements}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bounty Award Section */}
      {solution.bountyAwarded && (
        <div className="bg-success/10 border border-success/30 rounded-lg p-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center">
              <Trophy className="w-6 h-6 text-success" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-success text-lg">Bounty Awarded!</h4>
              <p className="text-fg-default">
                You earned <span className="font-bold text-success">${solution.bountyAwarded}</span> for this solution
              </p>
              <p className="text-sm text-fg-muted mt-1">
                Awarded on {new Date(solution.reviewedAt || solution.submittedAt).toLocaleDateString()}
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-1 text-success font-bold text-2xl">
                <DollarSign className="w-6 h-6" />
                <span>{solution.bountyAwarded}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Feedback */}
      {solution.status === 'rejected' && (
        <div className="bg-danger/10 border border-danger/30 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-danger/20 rounded-full flex items-center justify-center flex-shrink-0">
              <XCircle className="w-6 h-6 text-danger" />
            </div>
            <div>
              <h4 className="font-bold text-danger text-lg mb-2">Solution Not Accepted</h4>
              <p className="text-fg-default mb-3">
                Your solution was reviewed but didn't meet the requirements for this bounty.
              </p>
              <div className="bg-canvas-overlay border border-default rounded-lg p-4">
                <h5 className="font-medium text-fg-default mb-2">What you can do next:</h5>
                <ul className="text-sm text-fg-muted space-y-1">
                  <li>• Review the creator's feedback above</li>
                  <li>• Submit a new improved solution</li>
                  <li>• Ask questions in the discussion section</li>
                  <li>• Learn from other accepted solutions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pending Status Info */}
      {solution.status === 'pending' && (
        <div className="bg-accent/10 border border-accent/30 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h4 className="font-bold text-accent text-lg mb-2">Review in Progress</h4>
              <p className="text-fg-default mb-3">
                Your solution is being reviewed by the horror creator and community.
              </p>
              <div className="bg-canvas-overlay border border-default rounded-lg p-4">
                <h5 className="font-medium text-fg-default mb-2">What happens next:</h5>
                <ul className="text-sm text-fg-muted space-y-1">
                  <li>• The creator will review your solution</li>
                  <li>• You'll be notified of the decision</li>
                  <li>• If accepted, you'll receive the bounty</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-canvas-default border border-default rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-fg-default flex items-center space-x-2">
                <Target className="w-6 h-6 text-accent" />
                <span>Your Solutions</span>
              </h2>
              <p className="text-fg-muted mt-1">
                Manage your solutions for "{submission.title}"
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-fg-muted hover:text-danger transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {selectedSolution ? (
            <SolutionDetailView solution={selectedSolution} />
          ) : (
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="flex items-center justify-between">
                <div className="text-sm text-fg-muted">
                  {userSolutions.length} solution{userSolutions.length !== 1 ? 's' : ''} submitted
                </div>
                {submission.status !== 'closed' && (
                  <button
                    onClick={onSubmitNewSolution}
                    className="bg-success text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center space-x-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Submit New Solution</span>
                  </button>
                )}
              </div>

              {/* Solutions List */}
              {userSolutions.length > 0 ? (
                <div className="space-y-4">
                  {userSolutions.map((solution) => (
                    <SolutionCard key={solution.id} solution={solution} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Target className="w-16 h-16 text-fg-muted mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-fg-muted mb-2">No Solutions Yet</h3>
                  <p className="text-fg-muted mb-6">
                    You haven't submitted any solutions for this bounty yet.
                  </p>
                  {submission.status !== 'closed' && (
                    <button
                      onClick={onSubmitNewSolution}
                      className="bg-success text-white px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center space-x-2 mx-auto"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Submit Your First Solution</span>
                    </button>
                  )}
                </div>
              )}

              {/* Info Panel */}
              <div className="bg-accent/10 border border-accent/30 rounded-lg p-6">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-accent mb-2">Solution Guidelines</h4>
                    <ul className="text-sm text-fg-default space-y-1">
                      <li>• You can submit multiple solutions for the same bounty</li>
                      <li>• Solutions cannot be edited after submission</li>
                      <li>• Only accepted solutions receive the bounty reward</li>
                      <li>• Provide clear explanations to increase acceptance chances</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Code Modal for fullscreen view */}
      {currentSolutionForModal && (
        <CodeModal
          isOpen={showCodeModal}
          onClose={() => setShowCodeModal(false)}
          code={currentSolutionForModal.code}
          language={submission.language}
          title={`Solution by ${currentSolutionForModal.author.username}`}
        />
      )}
    </div>
  );
};

export default SolutionManagementModal;