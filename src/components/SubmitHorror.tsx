import React, { useState, useEffect } from 'react';
import {
  Skull,
  Code,
  DollarSign,
  Eye,
  MessageSquare,
  User,
  Calendar,
  Filter,
  Search,
  Plus,
  Target,
  Clock,
  Flame,
  CheckCircle,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { CodeSubmission, User as UserType } from '../types';
import CodeSubmissionForm from './CodeSubmissionForm';
import HorrorDetailsView from './HorrorDetailsView';
import CodePreview from './CodePreview';
import { getUserCodeSubmissions, createCodeSubmission } from '../services/codeSubmissionService';

interface SubmitHorrorProps {
  user: UserType;
  onPageChange: (page: string) => void;
}

const SubmitHorror: React.FC<SubmitHorrorProps> = ({ user, onPageChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [viewingSubmission, setViewingSubmission] = useState<string | null>(null);
  const [userSubmissions, setUserSubmissions] = useState<CodeSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  const languages = ['all', 'JavaScript', 'Java', 'Python', 'CSS', 'SQL', 'C++', 'PHP'];
  const statuses = ['all', 'open', 'in_progress', 'solved', 'closed'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'bounty_high', label: 'Highest Bounty' },
    { value: 'bounty_low', label: 'Lowest Bounty' },
    { value: 'views_high', label: 'Most Views' },
  ];

  // Fetch user submissions on component mount
  useEffect(() => {
    const fetchUserSubmissions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const submissions = await getUserCodeSubmissions(user.id);
        setUserSubmissions(submissions);
      } catch (err) {
        console.error('Error fetching user submissions:', err);
        setError('Failed to load your code submissions. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserSubmissions();
  }, [user.id]);

  // Reset success state when showing submission form
  useEffect(() => {
    if (showSubmissionForm) {
      setSubmissionSuccess(false);
    }
  }, [showSubmissionForm]);

  // Show success message for 3 seconds after submission
  useEffect(() => {
    if (submissionSuccess) {
      const timer = setTimeout(() => {
        setSubmissionSuccess(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [submissionSuccess]);

  const filteredSubmissions = userSubmissions.filter(submission => {
    const matchesSearch = submission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLanguage = selectedLanguage === 'all' || submission.language === selectedLanguage;
    const matchesStatus = selectedStatus === 'all' || submission.status === selectedStatus;
    
    return matchesSearch && matchesLanguage && matchesStatus;
  });

  const sortedSubmissions = [...filteredSubmissions].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'bounty_high':
        return b.bounty - a.bounty;
      case 'bounty_low':
        return a.bounty - b.bounty;
      case 'views_high':
        return b.views - a.views;
      default:
        return 0;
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

  const handleSubmitHorror = async (submission: any) => {
    try {
      setIsSubmitting(true);
      setError(null);
      
      // Create the submission in the database
      const newSubmission = await createCodeSubmission({
        title: submission.title,
        description: submission.description,
        code: submission.code,
        language: submission.language,
        author: user,
        bounty: submission.bounty,
        status: 'open',
        difficulty: submission.difficulty,
        tags: submission.tags.filter((tag: string) => tag.trim() !== '')
      });
      
      // Add the new submission to the state
      setUserSubmissions(prev => [newSubmission, ...prev]);
      
      // Show success message and close form
      setSubmissionSuccess(true);
      setShowSubmissionForm(false);
      
    } catch (err) {
      console.error('Error submitting code horror:', err);
      setError('Failed to submit your code horror. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewDetails = (submissionId: string) => {
    setViewingSubmission(submissionId);
  };

  // If viewing a specific submission, show the details view
  if (viewingSubmission) {
    return (
      <HorrorDetailsView
        submissionId={viewingSubmission}
        user={user}
        onBack={() => setViewingSubmission(null)}
      />
    );
  }

  // If showing submission form, render it
  if (showSubmissionForm) {
    return (
      <CodeSubmissionForm
        user={user}
        onSubmit={handleSubmitHorror}
        onCancel={() => setShowSubmissionForm(false)}
      />
    );
  }

  const HorrorCard = ({ submission }: { submission: CodeSubmission }) => (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden hover:border-red-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-400/10 h-full flex flex-col">
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold mb-2 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer truncate"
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
            <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
            <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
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

        <div className="flex space-x-3 mt-auto">
          <button
            onClick={() => handleViewDetails(submission.id)}
            className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-red-500 dark:text-red-400 py-2 px-4 rounded-lg hover:border-red-400 transition-colors text-sm font-medium"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center space-x-3 text-gray-900 dark:text-white break-words">
            <Skull className="w-10 h-10 text-red-500 dark:text-red-400 flex-shrink-0" />
            <span>Your Code Horrors</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Manage your cursed code submissions and view solutions</p>
        </div>
      </div>

      {/* Success Message */}
      {submissionSuccess && (
        <div className="bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-700 text-green-800 dark:text-green-300 rounded-lg p-4 flex items-start space-x-3 animate-fadeIn">
          <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium">Success!</h3>
            <p>Your code horror has been submitted successfully.</p>
          </div>
        </div>
      )}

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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 border border-red-400/20 rounded-lg p-6 text-center">
          <Skull className="w-8 h-8 text-red-500 dark:text-red-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-red-500 dark:text-red-400 mb-1">{userSubmissions.length}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Total Horrors</div>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-green-400/20 rounded-lg p-6 text-center">
          <DollarSign className="w-8 h-8 text-green-500 dark:text-green-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-green-500 dark:text-green-400 mb-1">
            ${userSubmissions.reduce((sum, sub) => sum + sub.bounty, 0)}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Total Bounties</div>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-blue-400/20 rounded-lg p-6 text-center">
          <Target className="w-8 h-8 text-blue-500 dark:text-blue-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-blue-500 dark:text-blue-400 mb-1">
            {userSubmissions.reduce((sum, sub) => sum + sub.solutions.length, 0)}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Solutions Received</div>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-yellow-400/20 rounded-lg p-6 text-center">
          <CheckCircle className="w-8 h-8 text-yellow-500 dark:text-yellow-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-yellow-500 dark:text-yellow-400 mb-1">
            {userSubmissions.filter(sub => sub.status === 'solved').length}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Solved Horrors</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search your submissions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-600 rounded-lg pl-10 pr-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-red-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-red-400 transition-colors"
          >
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </button>

          {/* Submit New Horror Button */}
          <button
            onClick={() => setShowSubmissionForm(true)}
            disabled={isSubmitting}
            className="bg-red-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-red-400 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                <span>Submit New Horror</span>
              </>
            )}
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Language</label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-red-400 focus:outline-none"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang === 'all' ? 'All Languages' : lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-red-400 focus:outline-none"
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
                  className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:border-red-400 focus:outline-none"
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
          <Loader2 className="w-12 h-12 text-red-500 dark:text-red-400 mx-auto mb-4 animate-spin" />
          <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">Loading Your Horrors</h3>
          <p className="text-gray-500 dark:text-gray-400">Please wait while we fetch your submissions...</p>
        </div>
      )}

      {/* Results */}
      {!isLoading && (
        <div className="flex items-center justify-between">
          <p className="text-gray-600 dark:text-gray-400">
            Showing {sortedSubmissions.length} of {userSubmissions.length} submissions
          </p>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Flame className="w-4 h-4 text-red-500 dark:text-red-400" />
            <span>Your coding nightmares</span>
          </div>
        </div>
      )}

      {/* Submissions Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {sortedSubmissions.map((submission) => (
            <HorrorCard key={submission.id} submission={submission} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && sortedSubmissions.length === 0 && (
        <div className="text-center py-12">
          <Skull className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-500 dark:text-gray-400 mb-2">No Horrors Found</h3>
          <p className="text-gray-400 mb-6">
            {searchTerm || selectedLanguage !== 'all' || selectedStatus !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'You haven\'t submitted any code horrors yet'
            }
          </p>
          <button
            onClick={() => {
              if (searchTerm || selectedLanguage !== 'all' || selectedStatus !== 'all') {
                setSearchTerm('');
                setSelectedLanguage('all');
                setSelectedStatus('all');
              } else {
                setShowSubmissionForm(true);
              }
            }}
            className="bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-400 transition-colors font-bold flex items-center space-x-2 mx-auto"
          >
            {searchTerm || selectedLanguage !== 'all' || selectedStatus !== 'all' ? (
              <>
                <Filter className="w-5 h-5" />
                <span>Clear Filters</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                <span>Submit Your First Horror</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default SubmitHorror;