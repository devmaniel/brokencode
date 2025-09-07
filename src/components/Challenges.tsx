import React, { useState } from 'react';
import {
  Trophy,
  Clock,
  Users,
  DollarSign,
  Zap,
  Target,
  Star,
  Calendar,
  Play,
  Award,
  Flame,
  Crown,
  Code,
  Timer,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Filter,
  Search
} from 'lucide-react';
import { Challenge, User } from '../types';

interface ChallengesProps {
  user: User;
  onPageChange: (page: string) => void;
}

const Challenges: React.FC<ChallengesProps> = ({ user, onPageChange }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'completed'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');

  const mockChallenges: Challenge[] = [
    {
      id: '1',
      title: 'Speed Debugging Championship',
      description: 'Fix 10 critical bugs in 30 minutes. Test your debugging skills under pressure with real production code nightmares.',
      timeLimit: 30,
      difficulty: 'hard',
      participants: 156,
      prize: 1000,
      startTime: '2024-01-25T18:00:00Z',
      endTime: '2024-01-25T18:30:00Z',
      status: 'upcoming'
    },
    {
      id: '2',
      title: 'Code Golf: Shortest Horror',
      description: 'Create the most cursed code in under 100 characters. Creativity and chaos are equally rewarded.',
      timeLimit: 60,
      difficulty: 'medium',
      participants: 89,
      prize: 500,
      startTime: '2024-01-24T20:00:00Z',
      endTime: '2024-01-24T21:00:00Z',
      status: 'active'
    },
    {
      id: '3',
      title: 'Null Pointer Nightmare',
      description: 'Navigate through a maze of null references and memory leaks. Only the bravest survive this Java hellscape.',
      timeLimit: 45,
      difficulty: 'nightmare',
      participants: 234,
      prize: 2000,
      startTime: '2024-01-26T15:00:00Z',
      endTime: '2024-01-26T15:45:00Z',
      status: 'upcoming'
    },
    {
      id: '4',
      title: 'CSS Layout Chaos',
      description: 'Fix broken layouts that defy the laws of physics. Make sense of positioning nightmares.',
      timeLimit: 20,
      difficulty: 'easy',
      participants: 67,
      prize: 250,
      startTime: '2024-01-23T12:00:00Z',
      endTime: '2024-01-23T12:20:00Z',
      status: 'completed'
    },
    {
      id: '5',
      title: 'Algorithm Apocalypse',
      description: 'Optimize algorithms that run slower than a snail. Turn O(n³) nightmares into O(log n) dreams.',
      timeLimit: 90,
      difficulty: 'hard',
      participants: 178,
      prize: 1500,
      startTime: '2024-01-22T14:00:00Z',
      endTime: '2024-01-22T15:30:00Z',
      status: 'completed'
    },
    {
      id: '6',
      title: 'Security Breach Simulator',
      description: 'Find and fix security vulnerabilities before hackers exploit them. Real-world scenarios await.',
      timeLimit: 75,
      difficulty: 'nightmare',
      participants: 312,
      prize: 3000,
      startTime: '2024-01-27T10:00:00Z',
      endTime: '2024-01-27T11:15:00Z',
      status: 'upcoming'
    }
  ];

  const filteredChallenges = mockChallenges.filter(challenge => {
    const matchesTab = challenge.status === activeTab;
    const matchesSearch = challenge.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         challenge.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = selectedDifficulty === 'all' || challenge.difficulty === selectedDifficulty;
    
    return matchesTab && matchesSearch && matchesDifficulty;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400 bg-green-400/20 border-green-400/30';
      case 'medium': return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/30';
      case 'hard': return 'text-red-400 bg-red-400/20 border-red-400/30';
      case 'nightmare': return 'text-purple-400 bg-purple-400/20 border-purple-400/30';
      default: return 'text-gray-400 bg-gray-400/20 border-gray-400/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-400/20';
      case 'upcoming': return 'text-blue-400 bg-blue-400/20';
      case 'completed': return 'text-gray-400 bg-gray-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const formatTimeRemaining = (startTime: string) => {
    const now = new Date();
    const start = new Date(startTime);
    const diff = start.getTime() - now.getTime();
    
    if (diff <= 0) return 'Started';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const ChallengeCard = ({ challenge }: { challenge: Challenge }) => (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 hover:border-green-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-400/10">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-xl font-bold">{challenge.title}</h3>
            <span className={`px-2 py-1 rounded text-xs font-mono border ${getDifficultyColor(challenge.difficulty)}`}>
              {challenge.difficulty.toUpperCase()}
            </span>
          </div>
          <p className="text-gray-400 text-sm mb-4 line-clamp-2">{challenge.description}</p>
        </div>
        <div className="text-right ml-4">
          <div className="flex items-center space-x-1 text-yellow-400 font-bold text-xl mb-1">
            <DollarSign className="w-5 h-5" />
            <span>{challenge.prize}</span>
          </div>
          <div className="text-xs text-gray-400">prize pool</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-blue-400 mb-1">
            <Clock className="w-4 h-4" />
            <span className="font-bold">{challenge.timeLimit}min</span>
          </div>
          <div className="text-xs text-gray-400">duration</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-purple-400 mb-1">
            <Users className="w-4 h-4" />
            <span className="font-bold">{challenge.participants}</span>
          </div>
          <div className="text-xs text-gray-400">participants</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-green-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="font-bold text-xs">
              {new Date(challenge.startTime).toLocaleDateString()}
            </span>
          </div>
          <div className="text-xs text-gray-400">date</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className={`px-3 py-1 rounded-full text-xs font-mono ${getStatusColor(challenge.status)}`}>
            {challenge.status.toUpperCase()}
          </span>
          {challenge.status === 'upcoming' && (
            <span className="text-xs text-gray-400">
              Starts in {formatTimeRemaining(challenge.startTime)}
            </span>
          )}
        </div>
        <button 
          className={`px-6 py-2 rounded-lg font-bold transition-all duration-200 flex items-center space-x-2 ${
            challenge.status === 'active' 
              ? 'bg-green-400 text-black hover:bg-green-300' 
              : challenge.status === 'upcoming'
              ? 'bg-blue-500 text-white hover:bg-blue-400'
              : 'bg-gray-600 text-gray-300 cursor-not-allowed'
          }`}
          disabled={challenge.status === 'completed'}
        >
          {challenge.status === 'active' && <Play className="w-4 h-4" />}
          {challenge.status === 'upcoming' && <Calendar className="w-4 h-4" />}
          {challenge.status === 'completed' && <CheckCircle className="w-4 h-4" />}
          <span>
            {challenge.status === 'active' ? 'Join Now' : 
             challenge.status === 'upcoming' ? 'Register' : 'Completed'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center space-x-3">
            <Trophy className="w-10 h-10 text-yellow-400" />
            <span>Challenges</span>
          </h1>
          <p className="text-gray-400 text-lg">Compete in coding challenges and win prizes</p>
        </div>
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <p className="text-2xl font-bold text-yellow-400">{user.stats.successfulFixes}</p>
            <p className="text-sm text-gray-400">Challenges Won</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-green-400">$2,500</p>
            <p className="text-sm text-gray-400">Total Winnings</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900 border border-yellow-400/20 rounded-lg p-6 text-center">
          <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-yellow-400 mb-1">12</div>
          <div className="text-sm text-gray-400">Active Challenges</div>
        </div>
        <div className="bg-gray-900 border border-blue-400/20 rounded-lg p-6 text-center">
          <Users className="w-8 h-8 text-blue-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-blue-400 mb-1">1,234</div>
          <div className="text-sm text-gray-400">Total Participants</div>
        </div>
        <div className="bg-gray-900 border border-green-400/20 rounded-lg p-6 text-center">
          <DollarSign className="w-8 h-8 text-green-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-green-400 mb-1">$50K</div>
          <div className="text-sm text-gray-400">Prize Pool</div>
        </div>
        <div className="bg-gray-900 border border-purple-400/20 rounded-lg p-6 text-center">
          <Crown className="w-8 h-8 text-purple-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-purple-400 mb-1">#{user.level}</div>
          <div className="text-sm text-gray-400">Your Rank</div>
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-800 rounded-lg p-1">
            {[
              { id: 'active', label: 'Active', icon: Play },
              { id: 'upcoming', label: 'Upcoming', icon: Calendar },
              { id: 'completed', label: 'Completed', icon: CheckCircle }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-green-400 text-black'
                    : 'text-gray-400 hover:text-green-400'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search challenges..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Difficulty Filter */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-green-400 focus:outline-none"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="nightmare">Nightmare</option>
          </select>
        </div>

        {/* Featured Challenge */}
        {activeTab === 'active' && (
          <div className="bg-gradient-to-r from-yellow-400/10 to-red-400/10 border border-yellow-400/30 rounded-xl p-6 mb-6">
            <div className="flex items-center space-x-2 mb-3">
              <Flame className="w-5 h-5 text-red-400" />
              <span className="text-yellow-400 font-bold text-sm">FEATURED CHALLENGE</span>
            </div>
            <h3 className="text-2xl font-bold mb-2">Code Golf: Shortest Horror</h3>
            <p className="text-gray-300 mb-4">Create the most cursed code in under 100 characters. Creativity and chaos are equally rewarded.</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-1 text-yellow-400">
                  <DollarSign className="w-5 h-5" />
                  <span className="font-bold text-xl">$500</span>
                </div>
                <div className="flex items-center space-x-1 text-blue-400">
                  <Users className="w-4 h-4" />
                  <span>89 participants</span>
                </div>
                <div className="flex items-center space-x-1 text-red-400">
                  <Timer className="w-4 h-4" />
                  <span>23m remaining</span>
                </div>
              </div>
              <button className="bg-yellow-400 text-black px-6 py-3 rounded-lg font-bold hover:bg-yellow-300 transition-colors flex items-center space-x-2">
                <Play className="w-5 h-5" />
                <span>Join Now</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Challenge Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredChallenges.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
        ))}
      </div>

      {/* Empty State */}
      {filteredChallenges.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-400 mb-2">No Challenges Found</h3>
          <p className="text-gray-500 mb-6">Try adjusting your search or check back later for new challenges</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedDifficulty('all');
              setActiveTab('active');
            }}
            className="bg-green-400 text-black px-6 py-3 rounded-lg hover:bg-green-300 transition-colors font-bold"
          >
            View All Challenges
          </button>
        </div>
      )}

      {/* Upcoming Events */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
          <Calendar className="w-6 h-6 text-blue-400" />
          <span>Upcoming Events</span>
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
            <div>
              <h3 className="font-bold">Weekly Championship</h3>
              <p className="text-sm text-gray-400">Every Sunday at 3 PM UTC</p>
            </div>
            <div className="text-right">
              <div className="text-yellow-400 font-bold">$5,000</div>
              <div className="text-xs text-gray-400">Grand Prize</div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
            <div>
              <h3 className="font-bold">Monthly Tournament</h3>
              <p className="text-sm text-gray-400">First Saturday of every month</p>
            </div>
            <div className="text-right">
              <div className="text-yellow-400 font-bold">$10,000</div>
              <div className="text-xs text-gray-400">Grand Prize</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Challenges;