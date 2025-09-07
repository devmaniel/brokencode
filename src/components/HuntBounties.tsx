import React, { useState, useEffect } from 'react';
import {
  Target,
  DollarSign,
  Code,
  Eye,
  MessageSquare,
  Clock,
  User,
  Filter,
  Search,
  SortAsc,
  SortDesc,
  Zap,
  Star,
  Flame,
  Send,
  CheckCircle,
  AlertTriangle,
  Trophy,
  Award,
  X,
  Loader2
} from 'lucide-react';
import { CodeSubmission, User as UserType } from '../types';
import BountyDetailsView from './BountyDetailsView';
import CodePreview from './CodePreview';
import SolutionSubmissionModal from './SolutionSubmissionModal';
import SolutionSuccessModal from './SolutionSuccessModal';
import { getAllCodeSubmissions, createSolution } from '../services/codeSubmissionService';

interface HuntBountiesProps {
  user: UserType;
  onViewSubmission: (id: string) => void;
}

const HuntBounties: React.FC<HuntBountiesProps> = ({ user, onViewSubmission }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedBountyRange, setSelectedBountyRange] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('bounty_high');
  const [showFilters, setShowFilters] = useState(false);
  const [viewingSubmission, setViewingSubmission] = useState<string | null>(null);
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [selectedSubmissionForSolution, setSelectedSubmissionForSolution] = useState<CodeSubmission | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submissions, setSubmissions] = useState<CodeSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSolutionIds, setSubmittedSolutionIds] = useState<Set<string>>(new Set());

  // Fetch all code submissions on component mount
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getAllCodeSubmissions();
        setSubmissions(data);
        
        // Track which submissions the current user has already submitted solutions for
        const userSolutionIds = new Set<string>();
        data.forEach(submission => {
          const userSolutions = submission.solutions.filter(sol => sol.author.id === user.id);
          if (userSolutions.length > 0) {
            userSolutionIds.add(submission.id);
          }
        });
        setSubmittedSolutionIds(userSolutionIds);
      } catch (err) {
        console.error('Error fetching submissions:', err);
        setError('Failed to load bounties. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubmissions();
  }, [user.id]);

  const languages = ['all', 'JavaScript', 'Java', 'Python', 'CSS', 'SQL', 'C++', 'PHP'];
  const difficulties = ['all', 'easy', 'medium', 'hard', 'nightmare'];
  const bountyRanges = ['all', '1-99', '100-299', '300-499', '500+'];
  const statuses = ['all', 'open', 'in_progress', 'solved', 'closed'];
  const sortOptions = [
    { value: 'bounty_high', label: 'Highest Bounty' },
    { value: 'bounty_low', label: 'Lowest Bounty' },
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'views_high', label: 'Most Views' },
  ];

  const filteredSubmissions = submissions.filter(submission => {
    const matchesSearch = submission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLanguage = selectedLanguage === 'all' || submission.language === selectedLanguage;
    const matchesDifficulty = selectedDifficulty === 'all' || submission.difficulty === selectedDifficulty;
    const matchesStatus = selectedStatus === 'all' || submission.status === selectedStatus;
    
    let matchesBountyRange = true;
    if (selectedBountyRange !== 'all') {
      const bounty = submission.bounty;
      switch (selectedBountyRange) {
        case '1-99': matchesBountyRange = bounty >= 1 && bounty <= 99; break;
        case '100-299': matchesBountyRange = bounty >= 100 && bounty <= 299; break;
        case '300-499': matchesBountyRange = bounty >= 300 && bounty <= 499; break;
        case '500+': matchesBountyRange = bounty >= 500; break;
      }
    }
    
    return matchesSearch && matchesLanguage && matchesDifficulty && matchesBountyRange && matchesStatus;
  });

  const sortedSubmissions = [...filteredSubmissions].sort((a, b) => {
    switch (sortBy) {
      case 'bounty_high': return b.bounty - a.bounty;
      case 'bounty_low': return a.bounty - b.bounty;
      case 'newest': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'views_high': return b.views - a.views;
      default: return 0;
    }
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 dark:bg-green-400/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-400/30';
      case 'medium': return 'bg-yellow-100 dark:bg-yellow-400/20 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-400/30';
      case 'hard': return 'bg-red-100 dark:bg-red-400/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-400/30';
      case 'nightmare': return 'bg-purple-100 dark:bg-purple-400/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-400/30';
      default: return 'bg-gray-100 dark:bg-gray-400/20 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-400/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 dark:bg-green-400/20 text-green-600 dark:text-green-400';
      case 'in_progress': return 'bg-yellow-100 dark:bg-yellow-400/20 text-yellow-600 dark:text-yellow-400';
      case 'solved': return 'bg-blue-100 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400';
      case 'closed': return 'bg-gray-100 dark:bg-gray-400/20 text-gray-600 dark:text-gray-400';
      default: return 'bg-gray-100 dark:bg-gray-400/20 text-gray-600 dark:text-gray-400';
    }
  };

  const handleSubmitSolution = async (solution: any) => {
    if (!selectedSubmissionForSolution) return;
    
    try {
      setIsSubmitting(true);
      
      // Create the solution in the database
      const newSolution = await createSolution({
        ...solution,
        submissionId: selectedSubmissionForSolution.id,
        authorId: user.id
      });
      
      // Update the submissions state to include the new solution
      setSubmissions(prevSubmissions => {
        return prevSubmissions.map(sub => {
          if (sub.id === selectedSubmissionForSolution.id) {
            // Add the new solution to this submission
            return {
              ...sub,
              solutions: [...sub.solutions, newSolution],
              status: sub.status === 'open' ? 'in_progress' : sub.status
            };
          }
          return sub;
        });
      });
      
      // Add this submission ID to the set of submissions the user has solutions for
      setSubmittedSolutionIds(prev => new Set(prev).add(selectedSubmissionForSolution.id));
      
      // Show success modal after submission
      setShowSolutionModal(false);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Error submitting solution:', err);
      setError('Failed to submit solution. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewDetails = (submissionId: string) => {
    setViewingSubmission(submissionId);
  };

  const handleHuntBounty = (submission: CodeSubmission) => {
    setSelectedSubmissionForSolution(submission);
    setShowSolutionModal(true);
  };

  const handleCloseSolutionModal = () => {
    setShowSolutionModal(false);
    setSelectedSubmissionForSolution(null);
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  // Check if user has already submitted a solution for this bounty
  const hasSubmittedSolution = (submissionId: string) => {
    return submittedSolutionIds.has(submissionId);
  };

  // Get user's solution status for a submission
  const getUserSolutionStatus = (submission: CodeSubmission) => {
    const userSolutions = submission.solutions.filter(sol => sol.author.id === user.id);
    if (userSolutions.length === 0) return null;
    
    // Return the status of the most recently submitted solution
    return userSolutions.sort((a, b) => 
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    )[0].status;
  };

  // If viewing a specific submission, show the details view
  if (viewingSubmission) {
    return (
      <BountyDetailsView
        submissionId={viewingSubmission}
        user={user}
        onBack={() => setViewingSubmission(null)}
      />
    );
  }

  const BountyCard = ({ submission }: { submission: CodeSubmission }) => {
    const userSolutionStatus = getUserSolutionStatus(submission);
    const hasSubmitted = hasSubmittedSolution(submission.id);
    
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden hover:border-green-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-400/10 h-full flex flex-col">
        <div className="p-6 flex flex-col flex-grow">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold mb-2 hover:text-green-500 dark:hover:text-green-400 transition-colors cursor-pointer truncate"
                   onClick={() => handleViewDetails(submission.id)}>
                {submission.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 break-words">
                {submission.description}
              </p>
            </div>
            <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
              <div className="text-right">
                <div className="flex items-center space-x-1 text-green-500 dark:text-green-400 font-bold text-xl">
                  <DollarSign className="w-6 h-6" />
                  <span>{submission.bounty}</span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">bounty</div>
              </div>
            </div>
          </div>

          <CodePreview
            code={submission.code}
            language={submission.language}
            maxLines={3}
            maxHeight="100px"
            cursed={true}
            onViewDetails={() => handleViewDetails(submission.id)}
            className="mb-4"
          />

          <div className="flex flex-wrap items-center justify-between mb-4 gap-2 mt-auto">
            <div className="flex items-center space-x-4 flex-wrap gap-y-2">
              <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                <Eye className="w-4 h-4" />
                <span>{submission.views}</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                <MessageSquare className="w-4 h-4" />
                <span>{submission.comments.length}</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                <Target className="w-4 h-4" />
                <span>{submission.solutions.length}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-2">
              <span className={`px-2 py-1 rounded text-xs font-mono border ${getDifficultyColor(submission.difficulty)}`}>
                {submission.difficulty.toUpperCase()}
              </span>
              <span className={`px-2 py-1 rounded text-xs font-mono ${getStatusColor(submission.status)}`}>
                {submission.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2 overflow-hidden">
              <User className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
              <span className="text-sm text-gray-600 dark:text-gray-400 truncate">{submission.author.username}</span>
              <span className="text-xs text-gray-500 flex-shrink-0">•</span>
              <span className="text-xs text-gray-500 flex-shrink-0 whitespace-nowrap">
                {new Date(submission.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center space-x-1 flex-shrink-0">
              {submission.tags.slice(0, 1).map((tag) => (
                <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded truncate max-w-[100px]">
                  #{tag}
                </span>
              ))}
              {submission.tags.length > 1 && (
                <span className="text-xs text-gray-500">+{submission.tags.length - 1}</span>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-auto">
            <button
              onClick={() => handleViewDetails(submission.id)}
              className="flex-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-green-500 dark:text-green-400 py-2 px-4 rounded-lg hover:border-green-400 transition-colors text-sm font-medium"
            >
              View Details
            </button>
            
            {hasSubmitted ? (
              <button
                onClick={() => handleViewDetails(submission.id)}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold ${
                  userSolutionStatus === 'accepted'
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-700'
                    : userSolutionStatus === 'rejected'
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-700'
                    : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-700'
                }`}
              >
                {userSolutionStatus === 'accepted' 
                  ? 'Solution Accepted' 
                  : userSolutionStatus === 'rejected'
                  ? 'Solution Rejected'
                  : 'Solution Pending'}
              </button>
            ) : (
              <button
                onClick={() => handleHuntBounty(submission)}
                disabled={submission.status === 'closed' || submission.status === 'solved'}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold ${
                  submission.status === 'closed' || submission.status === 'solved'
                    ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                    : 'bg-green-500 text-white hover:bg-green-400 transition-colors'
                }`}
              >
                {submission.status === 'closed' 
                  ? 'Closed' 
                  : submission.status === 'solved' 
                    ? 'Solved' 
                    : 'Hunt This Bounty'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center space-x-3 text-gray-900 dark:text-white break-words">
            <Target className="w-10 h-10 text-green-500 dark:text-green-400 flex-shrink-0" />
            <span>Hunt Bounties</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Find cursed code, fix it, and earn bounties</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-green-500 dark:text-green-400">{filteredSubmissions.length}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Available Bounties</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-800 dark:text-red-300 rounded-lg p-4 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium">Error</h3>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search bounties, tags, or descriptions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-600 rounded-lg pl-10 pr-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-green-400 transition-colors"
          >
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Language</label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-green-400 focus:outline-none"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang === 'all' ? 'All Languages' : lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Difficulty</label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-green-400 focus:outline-none"
                >
                  {difficulties.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff === 'all' ? 'All Difficulties' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bounty Range</label>
                <select
                  value={selectedBountyRange}
                  onChange={(e) => setSelectedBountyRange(e.target.value)}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-green-400 focus:outline-none"
                >
                  {bountyRanges.map((range) => (
                    <option key={range} value={range}>
                      {range === 'all' ? 'All Ranges' : `$${range}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-green-400 focus:outline-none"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status === 'all' ? 'All Statuses' : status.replace('_', ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-green-400 focus:outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 text-green-500 dark:text-green-400 mx-auto mb-4 animate-spin" />
          <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">Loading Bounties</h3>
          <p className="text-gray-500 dark:text-gray-400">Please wait while we fetch available bounties...</p>
        </div>
      )}

      {/* Results */}
      {!isLoading && (
        <div className="flex items-center justify-between">
          <p className="text-gray-600 dark:text-gray-400">
            Showing {sortedSubmissions.length} available bounties
          </p>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Flame className="w-4 h-4 text-red-500 dark:text-red-400" />
            <span>Fresh bounties updated every minute</span>
          </div>
        </div>
      )}

      {/* Bounty Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {sortedSubmissions.map((submission) => (
          <BountyCard key={submission.id} submission={submission} />
        ))}
      </div>

      {/* Empty State */}
      {!isLoading && sortedSubmissions.length === 0 && (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-500 dark:text-gray-400 mb-2">No Bounties Found</h3>
          <p className="text-gray-400 mb-6">Try adjusting your search or filters</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedLanguage('all');
              setSelectedDifficulty('all');
              setSelectedBountyRange('all');
              setSelectedStatus('all');
            }}
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-400 transition-colors font-bold"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Solution Submission Modal */}
      {selectedSubmissionForSolution && (
        <SolutionSubmissionModal
          isOpen={showSolutionModal}
          onClose={handleCloseSolutionModal}
          submission={selectedSubmissionForSolution}
          user={user}
          onSubmitSolution={handleSubmitSolution}
        />
      )}

      {/* Success Modal - Rendered independently */}
      {selectedSubmissionForSolution && (
        <SolutionSuccessModal
          isOpen={showSuccessModal}
          onClose={handleCloseSuccessModal}
          submission={selectedSubmissionForSolution}
          user={user}
        />
      )}
    </div>
  );
};

export default HuntBounties;