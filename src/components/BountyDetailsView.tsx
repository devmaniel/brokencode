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
  Zap
} from 'lucide-react';
import { CodeSubmission, User as UserType, Solution, Comment } from '../types';
import CodeModal from './CodeModal';
import CodeEditor from './CodeEditor';
import CodePreview from './CodePreview';
import SolutionSubmissionModal from './SolutionSubmissionModal';
import SolutionManagementModal from './SolutionManagementModal';
import SolutionSuccessModal from './SolutionSuccessModal';
import { getCodeSubmissionById, createComment, createSolution } from '../services/codeSubmissionService';

interface BountyDetailsViewProps {
  submissionId: string;
  user: UserType;
  onBack: () => void;
}

const BountyDetailsView: React.FC<BountyDetailsViewProps> = ({ submissionId, user, onBack }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [showSolutionManagement, setShowSolutionManagement] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [submission, setSubmission] = useState<CodeSubmission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentContent, setCommentContent] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [userSolutions, setUserSolutions] = useState<Solution[]>([]);
  const [isSubmittingSolution, setIsSubmittingSolution] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'explanation' | 'testCases' | 'improvements'>('code');
  const [viewingSolution, setViewingSolution] = useState<Solution | null>(null);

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
          
          // Filter solutions by current user
          const userSols = data.solutions.filter(sol => sol.author.id === user.id);
          setUserSolutions(userSols);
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
  }, [submissionId, user.id]);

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

  const handleSubmitSolution = async (solution: any) => {
    if (!submission) return;
    
    try {
      setIsSubmittingSolution(true);
      
      // Create the solution in the database
      const newSolution = await createSolution({
        ...solution,
        submissionId: submission.id,
        authorId: user.id
      });
      
      // Add the new solution to the user's solutions
      setUserSolutions(prev => [...prev, newSolution]);
      
      // Add the solution to the submission's solutions
      setSubmission(prev => {
        if (!prev) return null;
        return {
          ...prev,
          solutions: [...prev.solutions, newSolution],
          status: prev.status === 'open' ? 'in_progress' : prev.status
        };
      });
      
      // Show success modal after submission
      setShowSolutionModal(false);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Error submitting solution:', err);
      setError('Failed to submit solution. Please try again.');
    } finally {
      setIsSubmittingSolution(false);
    }
  };

  const handleViewSolutionManagement = () => {
    setShowSolutionManagement(true);
  };

  const handleSubmitComment = async () => {
    if (!submission || !commentContent.trim() || isSubmittingComment) return;
    
    try {
      setIsSubmittingComment(true);
      
      // Create the comment in the database
      const newComment = await createComment(
        submission.id,
        user.id,
        commentContent
      );
      
      // Add the comment to the submission
      setSubmission(prev => {
        if (!prev) return null;
        return {
          ...prev,
          comments: [...prev.comments, newComment]
        };
      });
      
      // Clear the comment input
      setCommentContent('');
    } catch (err) {
      console.error('Error submitting comment:', err);
      setError('Failed to post comment. Please try again.');
    } finally {
      setIsSubmittingComment(false);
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
          <div className="flex-1 min-w-0">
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
            <p className="text-sm opacity-90">{solution.status === 'accepted' 
              ? 'Your solution has been accepted and you\'ve earned the bounty!' 
              : solution.status === 'rejected'
              ? 'Your solution was not accepted. You can submit a new one.'
              : 'Your solution is being reviewed by the creator and community.'}</p>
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
            <div className="flex-1 min-w-0">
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
          <CodeEditor
            code={solution.code}
            language={submission.language}
            readOnly={true}
            maxHeight="300px"
            onCopy={() => handleCopyCode(solution.code)}
            onFullscreen={() => setShowCodeModal(true)}
          />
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
              <X className="w-6 h-6 text-danger" />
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
            <span>Back to Bounties</span>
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
            Return to Bounties
          </button>
        </div>
      </div>
    );
  }

  // Check if user has already submitted a solution
  const hasSubmittedSolution = userSolutions.length > 0;
  
  // Get the status of the user's most recent solution
  const getUserSolutionStatus = () => {
    if (!hasSubmittedSolution) return null;
    
    // Return the status of the most recently submitted solution
    return userSolutions.sort((a, b) => 
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    )[0].status;
  };
  
  const userSolutionStatus = getUserSolutionStatus();

  return (
    <div className="p-6 max-w-6xl mx-auto bg-canvas-default text-fg-default">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-fg-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Bounties</span>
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
          <CodeEditor
            code={submission.code}
            language={submission.language}
            readOnly={true}
            cursed={true}
            onCopy={() => handleCopyCode()}
            onFullscreen={() => setShowCodeModal(true)}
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
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                    />
                    <div className="flex justify-end mt-3">
                      <button 
                        onClick={handleSubmitComment}
                        disabled={!commentContent.trim() || isSubmittingComment}
                        className="bg-success text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isSubmittingComment ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Posting...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Post Comment</span>
                          </>
                        )}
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
              <p className="text-fg-muted">Bounty Reward</p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Status</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  submission.status === 'closed' 
                    ? 'bg-gray-500/20 text-gray-400' 
                    : submission.status === 'solved'
                    ? 'bg-blue-500/20 text-blue-400'
                    : submission.status === 'in_progress'
                    ? 'bg-yellow-500/20 text-yellow-400'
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

              {/* Solution Action Buttons */}
              <div className="pt-2 space-y-3">
                {hasSubmittedSolution ? (
                  <div className="space-y-3">
                    <div className={`p-3 rounded-lg border ${
                      userSolutionStatus === 'accepted'
                        ? 'bg-success/10 border-success/30 text-success'
                        : userSolutionStatus === 'rejected'
                        ? 'bg-danger/10 border-danger/30 text-danger'
                        : 'bg-warning/10 border-warning/30 text-warning'
                    }`}>
                      <div className="flex items-center space-x-2 mb-1">
                        {userSolutionStatus === 'accepted' && <CheckCircle className="w-4 h-4" />}
                        {userSolutionStatus === 'rejected' && <X className="w-4 h-4" />}
                        {userSolutionStatus === 'pending' && <Clock className="w-4 h-4" />}
                        <span className="font-medium">
                          {userSolutionStatus === 'accepted' 
                            ? 'Solution Accepted!' 
                            : userSolutionStatus === 'rejected'
                            ? 'Solution Rejected'
                            : 'Solution Pending Review'}
                        </span>
                      </div>
                      <p className="text-sm">
                        {userSolutionStatus === 'accepted' 
                          ? 'Congratulations! Your solution was accepted and you earned the bounty.' 
                          : userSolutionStatus === 'rejected'
                          ? 'Your solution was not accepted. You can submit a new one.'
                          : 'Your solution is being reviewed by the creator.'}
                      </p>
                    </div>
                    
                    <button
                      onClick={handleViewSolutionManagement}
                      className="w-full bg-canvas-subtle border border-default text-fg-default py-3 px-4 rounded-lg hover:border-accent transition-colors font-bold flex items-center justify-center space-x-2"
                    >
                      <List className="w-5 h-5" />
                      <span>View My Solutions ({userSolutions.length})</span>
                    </button>
                    
                    {(userSolutionStatus === 'rejected' || submission.status !== 'closed') && (
                      <button
                        onClick={() => setShowSolutionModal(true)}
                        disabled={submission.status === 'closed' || submission.status === 'solved' || isSubmittingSolution}
                        className={`w-full py-3 px-4 rounded-lg font-bold flex items-center justify-center space-x-2 ${
                          submission.status === 'closed' || submission.status === 'solved' || isSubmittingSolution
                            ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                            : 'bg-success text-white hover:opacity-90 transition-opacity'
                        }`}
                      >
                        {isSubmittingSolution ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5" />
                            <span>Submit New Solution</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setShowSolutionModal(true)}
                    disabled={submission.status === 'closed' || submission.status === 'solved' || isSubmittingSolution}
                    className={`w-full py-3 px-4 rounded-lg font-bold flex items-center justify-center space-x-2 ${
                      submission.status === 'closed' || submission.status === 'solved' || isSubmittingSolution
                        ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        : 'bg-success text-white hover:opacity-90 transition-opacity'
                    }`}
                  >
                    {isSubmittingSolution ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>
                          {submission.status === 'closed' 
                            ? 'Submissions Closed' 
                            : submission.status === 'solved' 
                              ? 'Already Solved' 
                              : 'Submit Solution'}
                        </span>
                      </>
                    )}
                  </button>
                )}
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

          {/* Author Info */}
          <div className="bg-canvas-overlay border border-default rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 text-fg-default">Submitted by</h3>
            <div className="flex items-center space-x-3 mb-4">
              <img
                src={submission.author.avatar || "https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=150"}
                alt={submission.author.username}
                className="w-12 h-12 rounded-full border border-default"
              />
              <div>
                <h4 className="font-bold text-fg-default">{submission.author.username}</h4>
                <p className="text-sm text-fg-muted">{submission.author.rank}</p>
                <p className="text-xs text-fg-subtle">Level {submission.author.level}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-fg-default">{submission.author.stats.codeSubmissions}</div>
                <div className="text-xs text-fg-subtle">Submissions</div>
              </div>
              <div>
                <div className="text-lg font-bold text-fg-default">{submission.author.stats.successfulFixes}</div>
                <div className="text-xs text-fg-subtle">Fixes</div>
              </div>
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

      {/* Solution Submission Modal */}
      <SolutionSubmissionModal
        isOpen={showSolutionModal}
        onClose={() => setShowSolutionModal(false)}
        submission={submission}
        user={user}
        onSubmitSolution={handleSubmitSolution}
      />

      {/* Solution Management Modal */}
      <SolutionManagementModal
        isOpen={showSolutionManagement}
        onClose={() => setShowSolutionManagement(false)}
        submission={submission}
        user={user}
        userSolutions={userSolutions}
        onSubmitNewSolution={() => {
          setShowSolutionManagement(false);
          setShowSolutionModal(true);
        }}
        onViewSolution={(solution) => {
          setShowSolutionManagement(false);
          setViewingSolution(solution);
        }}
      />

      {/* Success Modal */}
      <SolutionSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        submission={submission}
        user={user}
      />
    </div>
  );
};

export default BountyDetailsView;