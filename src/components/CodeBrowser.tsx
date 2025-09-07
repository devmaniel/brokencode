import React, { useState } from 'react';
import {
  Search,
  Filter,
  Code,
  DollarSign,
  ArrowUp,
  ArrowDown,
  Eye,
  MessageSquare,
  Clock,
  User,
  Tag,
  SortAsc,
  SortDesc,
  Grid,
  List,
  Zap,
  Star,
  Flame
} from 'lucide-react';
import { CodeSubmission, User as UserType } from '../types';

interface CodeBrowserProps {
  user: UserType;
  onViewSubmission: (id: string) => void;
}

const CodeBrowser: React.FC<CodeBrowserProps> = ({ user, onViewSubmission }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  // Mock data
  const mockSubmissions: CodeSubmission[] = [
    {
      id: '1',
      title: 'The Infinite Loop of Doom',
      description: 'A while loop that never ends... or does it? This cursed piece of code has been haunting production servers for months.',
      code: `while(true) {
  console.log("help me");
  if (Math.random() > 0.5) {
    continue;
  }
  // This will never execute... right?
  break;
}`,
      language: 'JavaScript',
      author: {
        id: '2',
        username: 'ChaosCreator',
        email: '',
        level: 25,
        xp: 0,
        balance: 0,
        totalEarned: 0,
        rank: 'Bug Breeder',
        badges: [],
        joinedAt: '',
        stats: {
          codeSubmissions: 0,
          bountiesHunted: 0,
          successfulFixes: 0,
          totalVotes: 0,
          averageRating: 0,
          streakDays: 0
        }
      },
      bounty: 150,
      votes: 42,
      status: 'open',
      difficulty: 'medium',
      tags: ['infinite-loop', 'javascript', 'cursed', 'production'],
      createdAt: '2024-01-20T10:00:00Z',
      updatedAt: '2024-01-20T10:00:00Z',
      solutions: [],
      comments: [],
      views: 234
    },
    {
      id: '2',
      title: 'Null Pointer Paradise',
      description: 'Every reference is null, welcome to paradise. This Java nightmare will make you question your life choices.',
      code: `String str = null;
System.out.println(str.length());
Object obj = null;
obj.toString();
List<String> list = null;
list.add("help");`,
      language: 'Java',
      author: {
        id: '3',
        username: 'NullMaster',
        email: '',
        level: 35,
        xp: 0,
        balance: 0,
        totalEarned: 0,
        rank: 'Exception Thrower',
        badges: [],
        joinedAt: '',
        stats: {
          codeSubmissions: 0,
          bountiesHunted: 0,
          successfulFixes: 0,
          totalVotes: 0,
          averageRating: 0,
          streakDays: 0
        }
      },
      bounty: 200,
      votes: 67,
      status: 'in_progress',
      difficulty: 'hard',
      tags: ['null-pointer', 'java', 'exception', 'nightmare'],
      createdAt: '2024-01-19T15:30:00Z',
      updatedAt: '2024-01-19T15:30:00Z',
      solutions: [],
      comments: [],
      views: 456
    },
    {
      id: '3',
      title: 'CSS From Hell',
      description: 'Positioning that defies the laws of physics and sanity.',
      code: `div {
  position: absolute;
  position: relative;
  position: fixed;
  top: 50%;
  bottom: 50%;
  left: 100%;
  right: -100%;
  margin: auto;
  float: left;
  float: right;
  display: none;
  display: block;
  display: inline-block;
}`,
      language: 'CSS',
      author: {
        id: '4',
        username: 'StyleDestroyer',
        email: '',
        level: 28,
        xp: 0,
        balance: 0,
        totalEarned: 0,
        rank: 'Layout Breaker',
        badges: [],
        joinedAt: '',
        stats: {
          codeSubmissions: 0,
          bountiesHunted: 0,
          successfulFixes: 0,
          totalVotes: 0,
          averageRating: 0,
          streakDays: 0
        }
      },
      bounty: 100,
      votes: 89,
      status: 'open',
      difficulty: 'nightmare',
      tags: ['css', 'positioning', 'cursed', 'layout'],
      createdAt: '2024-01-18T12:00:00Z',
      updatedAt: '2024-01-18T12:00:00Z',
      solutions: [],
      comments: [],
      views: 678
    },
    {
      id: '4',
      title: 'SQL Injection Playground',
      description: 'A query so vulnerable, it makes hackers cry tears of joy.',
      code: `String query = "SELECT * FROM users WHERE username = '" + userInput + "' AND password = '" + password + "'";
Statement stmt = connection.createStatement();
ResultSet rs = stmt.executeQuery(query);`,
      language: 'SQL',
      author: {
        id: '5',
        username: 'SecurityNightmare',
        email: '',
        level: 40,
        xp: 0,
        balance: 0,
        totalEarned: 0,
        rank: 'Vulnerability Creator',
        badges: [],
        joinedAt: '',
        stats: {
          codeSubmissions: 0,
          bountiesHunted: 0,
          successfulFixes: 0,
          totalVotes: 0,
          averageRating: 0,
          streakDays: 0
        }
      },
      bounty: 300,
      votes: 156,
      status: 'solved',
      difficulty: 'hard',
      tags: ['sql-injection', 'security', 'vulnerability', 'database'],
      createdAt: '2024-01-17T09:00:00Z',
      updatedAt: '2024-01-17T09:00:00Z',
      solutions: [],
      comments: [],
      views: 892
    }
  ];

  const languages = ['all', 'JavaScript', 'Java', 'Python', 'CSS', 'SQL', 'C++', 'PHP'];
  const difficulties = ['all', 'easy', 'medium', 'hard', 'nightmare'];
  const statuses = ['all', 'open', 'in_progress', 'solved', 'closed'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'bounty_high', label: 'Highest Bounty' },
    { value: 'bounty_low', label: 'Lowest Bounty' },
    { value: 'votes_high', label: 'Most Votes' },
    { value: 'votes_low', label: 'Least Votes' },
    { value: 'views_high', label: 'Most Views' },
  ];

  const filteredSubmissions = mockSubmissions.filter(submission => {
    const matchesSearch = submission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLanguage = selectedLanguage === 'all' || submission.language === selectedLanguage;
    const matchesDifficulty = selectedDifficulty === 'all' || submission.difficulty === selectedDifficulty;
    const matchesStatus = selectedStatus === 'all' || submission.status === selectedStatus;
    
    return matchesSearch && matchesLanguage && matchesDifficulty && matchesStatus;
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
      case 'votes_high':
        return b.votes - a.votes;
      case 'votes_low':
        return a.votes - b.votes;
      case 'views_high':
        return b.views - a.views;
      default:
        return 0;
    }
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-400/20 text-green-400 border-green-400/30';
      case 'medium': return 'bg-yellow-400/20 text-yellow-400 border-yellow-400/30';
      case 'hard': return 'bg-red-400/20 text-red-400 border-red-400/30';
      case 'nightmare': return 'bg-purple-400/20 text-purple-400 border-purple-400/30';
      default: return 'bg-gray-400/20 text-gray-400 border-gray-400/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-400/20 text-green-400';
      case 'in_progress': return 'bg-yellow-400/20 text-yellow-400';
      case 'solved': return 'bg-blue-400/20 text-blue-400';
      case 'closed': return 'bg-gray-400/20 text-gray-400';
      default: return 'bg-gray-400/20 text-gray-400';
    }
  };

  const CodeCard = ({ submission }: { submission: CodeSubmission }) => (
    <div 
      className="bg-gray-900 border border-gray-700 rounded-lg overflow-hidden hover:border-green-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-400/10 cursor-pointer"
      onClick={() => onViewSubmission(submission.id)}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2 hover:text-green-400 transition-colors">
              {submission.title}
            </h3>
            <p className="text-gray-400 text-sm line-clamp-2 mb-3">
              {submission.description}
            </p>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <div className="text-right">
              <div className="flex items-center space-x-1 text-green-400 font-bold text-lg">
                <DollarSign className="w-5 h-5" />
                <span>{submission.bounty}</span>
              </div>
              <div className="text-xs text-gray-400">bounty</div>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-600 rounded p-3 mb-4">
          <div className="flex items-center space-x-2 mb-2">
            <Code className="w-4 h-4 text-green-400" />
            <span className="text-sm text-gray-300 font-mono">{submission.language}</span>
          </div>
          <pre className="text-xs text-green-400 font-mono overflow-x-auto max-h-20 overflow-y-hidden">
            <code>{submission.code.substring(0, 150)}...</code>
          </pre>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1 text-sm">
              <ArrowUp className="w-4 h-4 text-green-400" />
              <span className="text-gray-300">{submission.votes}</span>
            </div>
            <div className="flex items-center space-x-1 text-sm text-gray-400">
              <Eye className="w-4 h-4" />
              <span>{submission.views}</span>
            </div>
            <div className="flex items-center space-x-1 text-sm text-gray-400">
              <MessageSquare className="w-4 h-4" />
              <span>{submission.comments.length}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 rounded text-xs font-mono border ${getDifficultyColor(submission.difficulty)}`}>
              {submission.difficulty.toUpperCase()}
            </span>
            <span className={`px-2 py-1 rounded text-xs font-mono ${getStatusColor(submission.status)}`}>
              {submission.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-700">
          <div className="flex items-center space-x-2">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">{submission.author.username}</span>
            <span className="text-xs text-gray-500">•</span>
            <span className="text-xs text-gray-500">
              {new Date(submission.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            {submission.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="px-2 py-1 bg-gray-800 text-gray-400 text-xs rounded">
                #{tag}
              </span>
            ))}
            {submission.tags.length > 2 && (
              <span className="text-xs text-gray-500">+{submission.tags.length - 2}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const CodeListItem = ({ submission }: { submission: CodeSubmission }) => (
    <div 
      className="bg-gray-900 border border-gray-700 rounded-lg p-6 hover:border-green-400/50 transition-all duration-300 cursor-pointer"
      onClick={() => onViewSubmission(submission.id)}
    >
      <div className="flex items-start space-x-6">
        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-xl font-bold mb-2 hover:text-green-400 transition-colors">
                {submission.title}
              </h3>
              <p className="text-gray-400 text-sm mb-3">
                {submission.description}
              </p>
            </div>
            <div className="flex items-center space-x-1 text-green-400 font-bold text-xl ml-4">
              <DollarSign className="w-6 h-6" />
              <span>{submission.bounty}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-1 text-sm">
                <ArrowUp className="w-4 h-4 text-green-400" />
                <span className="text-gray-300">{submission.votes}</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-400">
                <Eye className="w-4 h-4" />
                <span>{submission.views}</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-400">
                <MessageSquare className="w-4 h-4" />
                <span>{submission.comments.length}</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-400">
                <Code className="w-4 h-4" />
                <span>{submission.language}</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-400">
                <User className="w-4 h-4" />
                <span>{submission.author.username}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded text-xs font-mono border ${getDifficultyColor(submission.difficulty)}`}>
                {submission.difficulty.toUpperCase()}
              </span>
              <span className={`px-2 py-1 rounded text-xs font-mono ${getStatusColor(submission.status)}`}>
                {submission.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center space-x-3">
            <Code className="w-10 h-10 text-green-400" />
            <span>Code Horrors</span>
          </h1>
          <p className="text-gray-400 text-lg">Browse the most cursed code on the internet</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-green-400">{sortedSubmissions.length}</p>
            <p className="text-sm text-gray-400">Active Horrors</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search cursed code, tags, or descriptions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg hover:border-green-400 transition-colors"
          >
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center space-x-2 bg-gray-800 border border-gray-600 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid' ? 'bg-green-400 text-black' : 'text-gray-400 hover:text-green-400'
              }`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list' ? 'bg-green-400 text-black' : 'text-gray-400 hover:text-green-400'
              }`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-green-400 focus:outline-none"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang === 'all' ? 'All Languages' : lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Difficulty</label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-green-400 focus:outline-none"
                >
                  {difficulties.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff === 'all' ? 'All Difficulties' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-green-400 focus:outline-none"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status === 'all' ? 'All Statuses' : status.replace('_', ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-green-400 focus:outline-none"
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

      {/* Results */}
      <div className="flex items-center justify-between">
        <p className="text-gray-400">
          Showing {sortedSubmissions.length} of {mockSubmissions.length} code horrors
        </p>
        <div className="flex items-center space-x-2 text-sm text-gray-400">
          <Flame className="w-4 h-4 text-red-400" />
          <span>Fresh horrors updated every minute</span>
        </div>
      </div>

      {/* Code Submissions */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {sortedSubmissions.map((submission) => (
            <CodeCard key={submission.id} submission={submission} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedSubmissions.map((submission) => (
            <CodeListItem key={submission.id} submission={submission} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {sortedSubmissions.length === 0 && (
        <div className="text-center py-12">
          <Code className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-400 mb-2">No Code Horrors Found</h3>
          <p className="text-gray-500 mb-6">Try adjusting your search or filters</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedLanguage('all');
              setSelectedDifficulty('all');
              setSelectedStatus('all');
            }}
            className="bg-green-400 text-black px-6 py-3 rounded-lg hover:bg-green-300 transition-colors font-bold"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Load More */}
      {sortedSubmissions.length > 0 && (
        <div className="text-center pt-8">
          <button className="bg-gray-800 border border-gray-600 text-green-400 px-8 py-3 rounded-lg hover:border-green-400 hover:bg-gray-700 transition-colors font-bold">
            Load More Horrors
          </button>
        </div>
      )}
    </div>
  );
};

export default CodeBrowser;