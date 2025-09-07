import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  DollarSign,
  Code,
  User,
  Calendar,
  Eye,
  MessageSquare,
  Heart,
  Share2,
  Bookmark,
  Copy,
  Download,
  Maximize2,
  Minimize2,
  Send,
  X,
  CheckCircle,
  Clock,
  Trophy,
  Target,
  Skull,
  AlertTriangle,
  Plus,
  List,
  Loader2,
  FileText,
  Lightbulb,
  Zap,
  ExternalLink
} from 'lucide-react';
import { CodeSubmission, User as UserType, Solution } from '../types';
import CodeModal from './CodeModal';
import SolutionAcceptModal from './SolutionAcceptModal';
import SolutionRejectModal from './SolutionRejectModal';
import { getCodeSubmissionById, updateCodeSubmission } from '../services/codeSubmissionService';
import CodePreview from './CodePreview';

interface HorrorDetailsViewProps {
  submissionId: string;
  user: UserType;
  onBack: () => void;
}

const HorrorDetailsView: React.FC<HorrorDetailsViewProps> = ({ submissionId, user, onBack }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [showSolutionManagement, setShowSolutionManagement] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showCloseConfirmation, setShowCloseConfirmation] = useState(false);
  const [isClosingHorror, setIsClosingHorror] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [solutionToProcess, setSolutionToProcess] = useState<Solution | null>(null);
  const [submission, setSubmission] = useState<CodeSubmission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewingSolution, setViewingSolution] = useState<Solution | null>(null);
  const [activeTab, setActiveTab] = useState<'code' | 'explanation' | 'testCases' | 'improvements'>('code');
  const [showFullCode, setShowFullCode] = useState(false);

  // Fetch submission data
  useEffect(() => {
    const fetchSubmission = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getCodeSubmissionById(submissionId);
        if (data) {
          setSubmission(data);
          setLikes(data.votes);
        } else {
          setError('Submission not found');
        }
      } catch (err) {
        console.error('Error fetching submission:', err);
        setError('Failed to load submission details. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubmission();
  }, [submissionId]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-github-light-success-subtle dark:bg-github-success-subtle text-github-light-success-fg dark:text-github-success-fg border-github-light-success-muted dark:border-github-success-muted';
      case 'medium': return 'bg-github-light-warning-subtle dark:bg-github-warning-subtle text-github-light-warning-fg dark:text-github-warning-fg border-github-light-warning-muted dark:border-github-warning-muted';
      case 'hard': return 'bg-github-light-danger-subtle dark:bg-github-danger-subtle text-github-light-danger-fg dark:text-github-danger-fg border-github-light-danger-muted dark:border-github-danger-muted';
      case 'nightmare': return 'bg-purple-100 dark:bg-purple-400/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-400/30';
      default: return 'bg-canvas-subtle text-fg-muted border-border-default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle className="w-5 h-5 text-success" />;
      case 'rejected': return <X className="w-5 h-5 text-danger" />;
      case 'pending': return <Clock className="w-5 h-5 text-warning" />;
      default: return <AlertTriangle className="w-5 h-5 text-fg-muted" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-success/20 text-success border-success/30';
      case 'rejected': return 'bg-danger/20 text-danger border-danger/30';
      case 'pending': return 'bg-warning/20 text-warning border-warning/30';
      default: return 'bg-canvas-subtle text-fg-muted border-border-default';
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikes(prev => isLiked ? prev - 1 : prev + 1);
  };

  const handleCopyCode = (code?: string) => {
    if (code) {
      navigator.clipboard.writeText(code);
    } else if (submission) {
      navigator.clipboard.writeText(submission.code);
    }
    console.log('Code copied to clipboard');
  };

  const handleAcceptSolution = (solution: Solution) => {
    setSolutionToProcess(solution);
    setShowAcceptModal(true);
  };

  const handleRejectSolution = (solution: Solution) => {
    setSolutionToProcess(solution);
    setShowRejectModal(true);
  };

  const handleAcceptComplete = (solutionId: string, comment: string, bountyAmount: number) => {
    if (!submission) return;
    
    // Update the solution status
    const updatedSolutions = submission.solutions.map(sol => 
      sol.id === solutionId 
        ? { ...sol, status: 'accepted', bountyAwarded: bountyAmount, creatorComment: comment, reviewedAt: new Date().toISOString() }
        : sol
    );
    
    setSubmission({
      ...submission,
      solutions: updatedSolutions
    });
    
    setShowAcceptModal(false);
    setSolutionToProcess(null);
    console.log('Solution accepted with comment:', comment, 'Bounty awarded:', bountyAmount);
  };

  const handleRejectComplete = (solutionId: string, comment?: string) => {
    if (!submission) return;
    
    // Update the solution status
    const updatedSolutions = submission.solutions.map(sol => 
      sol.id === solutionId 
        ? { 
            ...sol, 
            status: 'rejected', 
            creatorComment: comment || sol.creatorComment,
            reviewedAt: new Date().toISOString()
          }
        : sol
    );
    
    setSubmission({
      ...submission,
      solutions: updatedSolutions
    });
    
    setShowRejectModal(false);
    setSolutionToProcess(null);
    console.log('Solution rejected with comment:', comment);
  };

  const handleCloseHorror = async () => {
    if (!submission) return;
    
    setIsClosingHorror(true);
    
    try {
      // Update the submission status in the database
      const updatedSubmission = await updateCodeSubmission(submission.id, {
        ...submission,
        status: 'closed'
      });
      
      // Update the local state with the updated submission
      setSubmission({
        ...submission,
        status: 'closed'
      });
      
      setShowCloseConfirmation(false);
      
      // Show success message or redirect
      console.log('Horror closed successfully');
    } catch (error) {
      console.error('Error closing horror:', error);
    } finally {
      setIsClosingHorror(false);
    }
  };

  const CommentComponent = ({ comment, isReply = false }: { comment: any, isReply?: boolean }) => (
    <div className={`${isReply ? 'ml-8 mt-4' : 'mb-6'}`}>
      <div className="bg-canvas-overlay border border-default rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <img
            src={comment.author.avatar || `https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150`}
            alt={comment.author.username}
            className="w-8 h-8 rounded-full border border-default"
          />
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="font-bold text-fg-default">{comment.author.username}</span>
              <span className="text-xs text-fg-muted">Level {comment.author.level}</span>
              <span className="text-xs text-fg-subtle">•</span>
              <span className="text-xs text-fg-subtle">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="text-fg-default mb-3 break-words">{comment.content}</p>
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-1 text-sm text-fg-muted hover:text-accent transition-colors">
                <Heart className="w-4 h-4" />
                <span>{comment.votes}</span>
              </button>
              <button className="text-sm text-fg-muted hover:text-accent transition-colors">
                Reply
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Render replies */}
      {comment.replies && comment.replies.map((reply: any) => (
        <CommentComponent key={reply.id} comment={reply} isReply={true} />
      ))}
    </div>
  );

  // Solution Detail View Component
  const SolutionDetailView = ({ solution }: { solution: Solution }) => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-fg-default">Solution Details</h3>
        <button
          onClick={() => setViewingSolution(null)}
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
            <p className="text-sm opacity-90">
              {solution.status === 'accepted' 
                ? 'This solution has been accepted and awarded the bounty!' 
                : solution.status === 'rejected'
                ? 'This solution was not accepted. The user can submit a new one.'
                : 'This solution is being reviewed by you and the community.'}
            </p>
          </div>
          {solution.bountyAwarded && (
            <div className="text-right">
              <div className="flex items-center space-x-1 text-success font-bold text-xl">
                <DollarSign className="w-5 h-5" />
                <span>{solution.bountyAwarded}</span>
              </div>
              <div className="text-xs opacity-75">Bounty Awarded</div>
            </div>
          )}
        </div>
      </div>

      {/* Creator Comment (for accepted/rejected solutions) */}
      {(solution.status === 'accepted' || solution.status === 'rejected') && solution.creatorComment && (
        <div className="bg-canvas-inset border border-default rounded-lg p-6">
          <div className="flex items-start space-x-4 mb-4">
            <img
              src={user.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
              alt={user.username}
              className="w-10 h-10 rounded-full border border-default"
            />
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h5 className="font-bold text-fg-default">{user.username}</h5>
                <span className="text-xs text-fg-muted">Horror Creator</span>
                <span className="text-xs text-fg-subtle">•</span>
                <span className="text-xs text-fg-subtle">
                  {new Date(solution.reviewedAt || solution.submittedAt).toLocaleDateString()}
                </span>
              </div>
              <div className="bg-canvas-overlay border border-default rounded-lg p-4">
                <h6 className="font-medium text-fg-default mb-2 flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Your Feedback</span>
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
          <div className="space-y-4">
            <div className="bg-canvas-inset border border-default rounded-lg p-4">
              <h5 className="font-medium text-fg-default mb-2">Solution Summary</h5>
              <div className="text-fg-default break-words">
                {solution.description}
              </div>
            </div>
            
            <div className="bg-canvas-inset border border-default rounded-lg p-4">
              <h5 className="font-medium text-fg-default mb-2">Detailed Explanation</h5>
              <div className="text-fg-default whitespace-pre-wrap break-words">
                {solution.explanation}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'testCases' && solution.testCases && (
          <div className="bg-canvas-inset border border-default rounded-lg p-4">
            <h5 className="font-medium text-fg-default mb-2">Test Cases</h5>
            <pre className="text-sm text-success font-mono overflow-x-auto whitespace-pre-wrap break-words">
              {solution.testCases}
            </pre>
          </div>
        )}

        {activeTab === 'improvements' && solution.improvements && (
          <div className="bg-canvas-inset border border-default rounded-lg p-4">
            <h5 className="font-medium text-fg-default mb-2">Additional Improvements</h5>
            <div className="text-fg-default whitespace-pre-wrap break-words">
              {solution.improvements}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons for Pending Solutions */}
      {solution.status === 'pending' && (
        <div className="flex items-center justify-end space-x-4 mt-6">
          <button
            onClick={() => handleRejectSolution(solution)}
            className="px-6 py-3 bg-danger/20 text-danger border border-danger/30 rounded-lg hover:bg-danger/30 transition-colors font-bold"
          >
            Reject Solution
          </button>
          <button
            onClick={() => handleAcceptSolution(solution)}
            className="px-6 py-3 bg-success/20 text-success border border-success/30 rounded-lg hover:bg-success/30 transition-colors font-bold"
          >
            Accept & Reward
          </button>
        </div>
      )}
    </div>
  );

  // Calculate total bounty awarded and remaining
  const totalBountyAwarded = submission?.solutions
    .filter(sol => sol.status === 'accepted' && sol.bountyAwarded)
    .reduce((sum, sol) => sum + (sol.bountyAwarded || 0), 0) || 0;
  
  const remainingBounty = submission ? submission.bounty - totalBountyAwarded : 0;
  const acceptedSolutionsCount = submission?.solutions.filter(sol => sol.status === 'accepted').length || 0;

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-accent mx-auto mb-4 animate-spin" />
          <h3 className="text-xl font-bold text-fg-default mb-2">Loading Submission</h3>
          <p className="text-fg-muted">Please wait while we fetch the details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !submission) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center space-x-4 mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-fg-muted hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Your Horrors</span>
          </button>
        </div>
        
        <div className="bg-danger/10 border border-danger/30 rounded-lg p-8 text-center">
          <AlertTriangle className="w-16 h-16 text-danger mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-fg-default mb-2">
            {error || 'Submission not found'}
          </h2>
          <p className="text-fg-muted mb-6">
            We couldn't load this submission. It may have been deleted or you may not have permission to view it.
          </p>
          <button
            onClick={onBack}
            className="bg-accent text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-colors"
          >
            Return to Your Horrors
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto bg-canvas-default text-fg-default">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-fg-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Your Horrors</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Title and Description */}
          <div>
            <h1 className="text-4xl font-bold mb-4 text-fg-default break-words">{submission.title}</h1>
            <div className="prose prose-gray dark:prose-invert max-w-none">
              <p className="text-fg-default leading-relaxed whitespace-pre-line break-words">
                {submission.description}
              </p>
            </div>
          </div>

          {/* Code Block */}
          <CodePreview
            code={submission.code}
            language={submission.language}
            cursed={true}
            onViewDetails={() => setShowCodeModal(true)}
            onFullscreen={() => setShowCodeModal(true)}
            maxHeight="500px"
          />

          {/* Solution Detail View (when a solution is selected) */}
          {viewingSolution && (
            <div className="bg-canvas-overlay border border-default rounded-xl p-6">
              <SolutionDetailView solution={viewingSolution} />
            </div>
          )}

          {/* Comments Section */}
          {!viewingSolution && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-fg-default flex items-center space-x-2">
                <MessageSquare className="w-6 h-6 text-accent" />
                <span>Discussion ({submission.comments.length})</span>
              </h2>

              {/* Add Comment Form */}
              <div className="bg-canvas-overlay border border-default rounded-lg p-6 mb-6">
                <div className="flex items-start space-x-3">
                  <img
                    src={user.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
                    alt={user.username}
                    className="w-8 h-8 rounded-full border border-default"
                  />
                  <div className="flex-1">
                    <textarea
                      placeholder="Share your thoughts on this code horror..."
                      rows={3}
                      className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                    />
                    <div className="flex justify-end mt-3">
                      <button className="bg-success text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity font-bold">
                        Post Comment
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comments List */}
              <div>
                {submission.comments.map((comment) => (
                  <CommentComponent key={comment.id} comment={comment} />
                ))}
              </div>

              {/* No Comments State */}
              {submission.comments.length === 0 && (
                <div className="text-center py-8 bg-canvas-subtle rounded-lg border border-default">
                  <MessageSquare className="w-12 h-12 text-fg-muted mx-auto mb-3" />
                  <h3 className="text-lg font-medium text-fg-default mb-2">No Comments Yet</h3>
                  <p className="text-fg-muted">Be the first to start the discussion about this code horror!</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Bounty Info */}
          <div className="bg-canvas-overlay border border-default rounded-lg p-6">
            <div className="text-center mb-6">
              <div className="flex items-center justify-center space-x-2 text-success mb-2">
                <DollarSign className="w-8 h-8" />
                <span className="text-4xl font-bold">{submission.bounty}</span>
              </div>
              <p className="text-fg-muted">Total Bounty Pool</p>
              
              {/* Bounty Distribution */}
              {totalBountyAwarded > 0 && (
                <div className="mt-4 p-4 bg-canvas-inset border border-default rounded-lg">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-fg-muted">Awarded:</span>
                      <span className="text-success font-bold">${totalBountyAwarded}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-fg-muted">Remaining:</span>
                      <span className="text-warning font-bold">${remainingBounty}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-fg-muted">Solutions Rewarded:</span>
                      <span className="text-accent font-bold">{acceptedSolutionsCount}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Status</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  submission.status === 'closed' 
                    ? 'bg-gray-500/20 text-gray-400' 
                    : 'bg-github-light-success-subtle dark:bg-github-success-subtle text-github-light-success-fg dark:text-github-success-fg'
                }`}>
                  {submission.status.toUpperCase()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Difficulty</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(submission.difficulty)}`}>
                  {submission.difficulty.toUpperCase()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Language</span>
                <span className="text-fg-default font-mono">{submission.language}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Views</span>
                <span className="text-fg-default">{submission.views}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Solutions</span>
                <span className="text-fg-default">{submission.solutions.length}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* View Solutions Button */}
              <button
                onClick={() => setShowSolutionManagement(true)}
                className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border border-border-default bg-canvas-subtle text-fg-default hover:border-accent hover:text-accent transition-colors"
              >
                <Trophy className="w-5 h-5" />
                <span>Manage Solutions ({submission.solutions.length})</span>
              </button>

              {/* Close Horror Button - Only show if status is open */}
              {submission.status === 'open' && (
                <button
                  onClick={() => setShowCloseConfirmation(true)}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 transition-colors"
                >
                  <X className="w-5 h-5" />
                  <span>Close Horror</span>
                </button>
              )}

              <button
                onClick={handleLike}
                className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border transition-colors ${
                  isLiked
                    ? 'bg-github-light-danger-subtle dark:bg-github-danger-subtle border-github-light-danger-muted dark:border-github-danger-muted text-github-light-danger-fg dark:text-github-danger-fg'
                    : 'bg-canvas-subtle border-border-default text-fg-muted hover:border-github-light-danger-muted dark:hover:border-github-danger-muted hover:text-github-light-danger-fg dark:hover:text-github-danger-fg'
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                <span>{likes} Likes</span>
              </button>

              <button
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border transition-colors ${
                  isBookmarked
                    ? 'bg-github-light-warning-subtle dark:bg-github-warning-subtle border-github-light-warning-muted dark:border-github-warning-muted text-github-light-warning-fg dark:text-github-warning-fg'
                    : 'bg-canvas-subtle border-border-default text-fg-muted hover:border-github-light-warning-muted dark:hover:border-github-warning-muted hover:text-github-light-warning-fg dark:hover:text-github-warning-fg'
                }`}
              >
                <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>

              <button className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border border-border-default text-fg-muted hover:border-accent hover:text-accent transition-colors">
                <Share2 className="w-5 h-5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Tags */}
          <div className="bg-canvas-overlay border border-default rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 text-fg-default">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {submission.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-canvas-subtle text-fg-default text-sm rounded-full hover:bg-github-light-success-subtle dark:hover:bg-github-success-subtle hover:text-github-light-success-fg dark:hover:text-github-success-fg transition-colors cursor-pointer"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Submission Details */}
          <div className="bg-canvas-overlay border border-default rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 text-fg-default">Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2 text-fg-muted">
                <Calendar className="w-4 h-4" />
                <span>Created {new Date(submission.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-2 text-fg-muted">
                <Clock className="w-4 h-4" />
                <span>Updated {new Date(submission.updatedAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-2 text-fg-muted">
                <Eye className="w-4 h-4" />
                <span>{submission.views} views</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Code Modal */}
      <CodeModal
        isOpen={showCodeModal}
        onClose={() => setShowCodeModal(false)}
        code={submission.code}
        language={submission.language}
        title={submission.title}
      />

      {/* Solutions Modal */}
      {showSolutionManagement && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-canvas-default border border-default rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-fg-default flex items-center space-x-2">
                  <Trophy className="w-6 h-6 text-warning" />
                  <span>Solution Management ({submission.solutions.length})</span>
                </h2>
                <button
                  onClick={() => setShowSolutionManagement(false)}
                  className="text-fg-muted hover:text-danger transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Bounty Summary */}
              <div className="bg-canvas-overlay border border-default rounded-lg p-6 mb-6">
                <h3 className="text-lg font-bold mb-4 text-fg-default">Bounty Distribution</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-canvas-inset rounded-lg">
                    <div className="text-2xl font-bold text-success">${submission.bounty}</div>
                    <div className="text-sm text-fg-muted">Total Pool</div>
                  </div>
                  <div className="text-center p-4 bg-canvas-inset rounded-lg">
                    <div className="text-2xl font-bold text-warning">${totalBountyAwarded}</div>
                    <div className="text-sm text-fg-muted">Awarded</div>
                  </div>
                  <div className="text-center p-4 bg-canvas-inset rounded-lg">
                    <div className="text-2xl font-bold text-accent">${remainingBounty}</div>
                    <div className="text-sm text-fg-muted">Remaining</div>
                  </div>
                </div>
                
                {remainingBounty > 0 && (
                  <div className="mt-4 p-4 bg-accent/10 border border-accent/30 rounded-lg">
                    <div className="flex items-center space-x-2 text-accent">
                      <AlertTriangle className="w-5 h-5" />
                      <span className="font-medium">You can still reward more solutions with the remaining ${remainingBounty}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {submission.solutions.map((solution) => (
                  <div key={solution.id} className="bg-canvas-overlay border border-default rounded-lg p-6 hover:border-accent/50 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={solution.author.avatar || `https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150`}
                          alt={solution.author.username}
                          className="w-10 h-10 rounded-full border border-default"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-fg-default">{solution.author.username}</h4>
                            <span className="text-xs text-fg-muted">Level {solution.author.level}</span>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(solution.status)}`}>
                              {solution.status.replace('_', ' ').toUpperCase()}
                            </span>
                          </div>
                          <p className="text-sm text-fg-muted">{solution.author.rank}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(solution.status)}
                        {solution.bountyAwarded && (
                          <div className="flex items-center space-x-1 text-success">
                            <Trophy className="w-4 h-4" />
                            <span className="font-bold">${solution.bountyAwarded}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-fg-default mb-3 break-words">{solution.description}</p>
                      
                      <div className="bg-canvas-inset border border-default rounded-lg p-3">
                        <pre className="text-sm text-success font-mono overflow-x-auto max-h-20 overflow-y-auto">
                          <code>{solution.code.substring(0, 150) + (solution.code.length > 150 ? '...' : '')}</code>
                        </pre>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-fg-muted mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(solution.submittedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => {
                          setShowSolutionManagement(false);
                          setViewingSolution(solution);
                        }}
                        className="px-3 py-1 bg-accent/20 text-accent border border-accent/30 rounded hover:bg-accent/30 transition-colors text-sm"
                      >
                        View Details
                      </button>
                    </div>

                    <div className="flex items-center justify-end">
                      {solution.status === 'pending' && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleRejectSolution(solution)}
                            className="px-3 py-1 bg-danger/20 text-danger border border-danger/30 rounded hover:bg-danger/30 transition-colors text-sm"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleAcceptSolution(solution)}
                            className="px-3 py-1 bg-success/20 text-success border border-success/30 rounded hover:bg-success/30 transition-colors text-sm"
                          >
                            Accept & Reward
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {submission.solutions.length === 0 && (
                <div className="text-center py-12">
                  <Target className="w-16 h-16 text-fg-muted mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-fg-muted mb-2">No Solutions Yet</h3>
                  <p className="text-fg-muted">
                    No one has submitted a solution for this horror yet. Share it to get more visibility!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Close Horror Confirmation Modal */}
      {showCloseConfirmation && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-canvas-default border border-default rounded-2xl max-w-md w-full">
            <div className="p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-warning/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <X className="w-8 h-8 text-warning" />
                </div>
                <h2 className="text-2xl font-bold text-fg-default mb-2">Close Horror?</h2>
                <p className="text-fg-muted">
                  This will stop accepting new solutions. You can still manage existing solutions. This action cannot be undone.
                </p>
              </div>

              <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-warning mb-1">What happens when you close?</h4>
                    <ul className="text-sm text-fg-default space-y-1">
                      <li>• No new solutions can be submitted</li>
                      <li>• You can still accept/reject existing solutions</li>
                      <li>• Remaining bounty can still be distributed</li>
                      <li>• Comments and discussions remain active</li>
                      <li>• The horror status changes to "CLOSED"</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4">
                <button
                  onClick={() => setShowCloseConfirmation(false)}
                  disabled={isClosingHorror}
                  className="px-6 py-3 text-fg-muted hover:text-fg-default transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCloseHorror}
                  disabled={isClosingHorror}
                  className="px-6 py-3 bg-danger text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center space-x-2"
                >
                  {isClosingHorror ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Closing...</span>
                    </>
                  ) : (
                    <>
                      <X className="w-4 h-4" />
                      <span>Close Horror</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accept Solution Modal */}
      {solutionToProcess && (
        <SolutionAcceptModal
          isOpen={showAcceptModal}
          onClose={() => {
            setShowAcceptModal(false);
            setSolutionToProcess(null);
          }}
          solution={solutionToProcess}
          submission={submission}
          user={user}
          onAcceptSolution={handleAcceptComplete}
          remainingBounty={remainingBounty}
        />
      )}

      {/* Reject Solution Modal */}
      {solutionToProcess && (
        <SolutionRejectModal
          isOpen={showRejectModal}
          onClose={() => {
            setShowRejectModal(false);
            setSolutionToProcess(null);
          }}
          solution={solutionToProcess}
          submission={submission}
          user={user}
          onRejectSolution={handleRejectComplete}
        />
      )}
    </div>
  );
};

export default HorrorDetailsView;