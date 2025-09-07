import React, { useState } from 'react';
import {
  Trophy,
  Crown,
  Star,
  TrendingUp,
  Award,
  Target,
  Code,
  DollarSign,
  Users,
  Calendar,
  Filter,
  Search,
  Medal,
  Flame,
  Zap,
  Shield,
  Skull
} from 'lucide-react';
import { User } from '../types';

interface LeaderboardProps {
  user: User;
  onPageChange: (page: string) => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ user, onPageChange }) => {
  const [activeTab, setActiveTab] = useState<'overall' | 'bounty-hunters' | 'code-creators' | 'monthly'>('overall');
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState('all-time');

  // Mock leaderboard data
  const mockLeaderboard = {
    overall: [
      {
        rank: 1,
        user: {
          id: '1',
          username: 'CodeNecromancer',
          avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 89,
          rank: 'Chaos Overlord',
          badges: ['🏆', '💀', '⚡', '🔥', '👑']
        },
        stats: {
          totalEarned: 45000,
          bountiesWon: 234,
          codeSubmissions: 156,
          successRate: 94,
          streak: 45
        }
      },
      {
        rank: 2,
        user: {
          id: '2',
          username: 'BugSlayer9000',
          avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 76,
          rank: 'Bug Exterminator',
          badges: ['🎯', '⚡', '🔥', '🛡️']
        },
        stats: {
          totalEarned: 38500,
          bountiesWon: 198,
          codeSubmissions: 89,
          successRate: 91,
          streak: 32
        }
      },
      {
        rank: 3,
        user: {
          id: '3',
          username: 'ChaosCreator',
          avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 72,
          rank: 'Horror Master',
          badges: ['💀', '🔥', '⚡']
        },
        stats: {
          totalEarned: 32000,
          bountiesWon: 145,
          codeSubmissions: 234,
          successRate: 87,
          streak: 28
        }
      },
      {
        rank: 4,
        user: {
          id: '4',
          username: 'NullPointerPro',
          avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 68,
          rank: 'Exception Thrower',
          badges: ['🎯', '⚡', '🛡️']
        },
        stats: {
          totalEarned: 28750,
          bountiesWon: 167,
          codeSubmissions: 123,
          successRate: 89,
          streak: 21
        }
      },
      {
        rank: 5,
        user: {
          id: '5',
          username: 'MemoryLeaker',
          avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 65,
          rank: 'Resource Destroyer',
          badges: ['💀', '🔥']
        },
        stats: {
          totalEarned: 25600,
          bountiesWon: 134,
          codeSubmissions: 178,
          successRate: 85,
          streak: 19
        }
      },
      // Add current user if not in top 5
      {
        rank: 42,
        user: {
          id: user.id,
          username: user.username,
          avatar: user.avatar,
          level: user.level,
          rank: user.rank,
          badges: ['🎯', '⚡']
        },
        stats: {
          totalEarned: user.totalEarned,
          bountiesWon: user.stats.bountiesHunted,
          codeSubmissions: user.stats.codeSubmissions,
          successRate: 78,
          streak: user.stats.streakDays
        }
      }
    ],
    bountyHunters: [
      {
        rank: 1,
        user: {
          id: '1',
          username: 'BugSlayer9000',
          avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 76,
          rank: 'Bug Exterminator',
          badges: ['🎯', '⚡', '🔥', '🛡️']
        },
        stats: {
          totalEarned: 38500,
          bountiesWon: 198,
          successRate: 91,
          avgResponseTime: '2.3h',
          streak: 32
        }
      },
      {
        rank: 2,
        user: {
          id: '2',
          username: 'CodeNecromancer',
          avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 89,
          rank: 'Chaos Overlord',
          badges: ['🏆', '💀', '⚡', '🔥', '👑']
        },
        stats: {
          totalEarned: 35200,
          bountiesWon: 176,
          successRate: 94,
          avgResponseTime: '1.8h',
          streak: 28
        }
      }
    ],
    codeCreators: [
      {
        rank: 1,
        user: {
          id: '1',
          username: 'ChaosCreator',
          avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 72,
          rank: 'Horror Master',
          badges: ['💀', '🔥', '⚡']
        },
        stats: {
          codeSubmissions: 234,
          totalBounties: 15600,
          avgBounty: 67,
          solveRate: 87,
          streak: 28
        }
      },
      {
        rank: 2,
        user: {
          id: '2',
          username: 'MemoryLeaker',
          avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
          level: 65,
          rank: 'Resource Destroyer',
          badges: ['💀', '🔥']
        },
        stats: {
          codeSubmissions: 178,
          totalBounties: 12400,
          avgBounty: 70,
          solveRate: 85,
          streak: 19
        }
      }
    ]
  };

  const getCurrentLeaderboard = () => {
    switch (activeTab) {
      case 'bounty-hunters': return mockLeaderboard.bountyHunters;
      case 'code-creators': return mockLeaderboard.codeCreators;
      default: return mockLeaderboard.overall;
    }
  };

  const filteredLeaderboard = getCurrentLeaderboard().filter(entry =>
    entry.user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-400" />;
      case 2: return <Medal className="w-6 h-6 text-gray-300" />;
      case 3: return <Award className="w-6 h-6 text-amber-600" />;
      default: return <span className="text-lg font-bold text-gray-400">#{rank}</span>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 border-yellow-400/30';
      case 2: return 'bg-gradient-to-r from-gray-300/20 to-gray-500/20 border-gray-300/30';
      case 3: return 'bg-gradient-to-r from-amber-600/20 to-amber-800/20 border-amber-600/30';
      default: return 'bg-gray-900 border-gray-700';
    }
  };

  const LeaderboardEntry = ({ entry, isCurrentUser = false }: { entry: any, isCurrentUser?: boolean }) => (
    <div className={`p-6 border rounded-xl transition-all duration-300 hover:scale-105 ${
      isCurrentUser 
        ? 'bg-green-400/10 border-green-400/30 shadow-lg shadow-green-400/10' 
        : getRankBg(entry.rank)
    }`}>
      <div className="flex items-center space-x-4">
        <div className="flex-shrink-0">
          {getRankIcon(entry.rank)}
        </div>
        
        <img
          src={entry.user.avatar}
          alt={entry.user.username}
          className="w-12 h-12 rounded-full border-2 border-gray-600"
        />
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-lg font-bold">{entry.user.username}</h3>
            {isCurrentUser && (
              <span className="px-2 py-1 bg-green-400 text-black text-xs rounded-full font-bold">YOU</span>
            )}
          </div>
          <div className="flex items-center space-x-3 text-sm text-gray-400">
            <span>Level {entry.user.level}</span>
            <span>•</span>
            <span>{entry.user.rank}</span>
          </div>
          <div className="flex items-center space-x-1 mt-1">
            {entry.user.badges.map((badge: string, index: number) => (
              <span key={index} className="text-lg">{badge}</span>
            ))}
          </div>
        </div>
        
        <div className="text-right">
          {activeTab === 'overall' && (
            <>
              <div className="text-2xl font-bold text-green-400">${entry.stats.totalEarned.toLocaleString()}</div>
              <div className="text-sm text-gray-400">Total Earned</div>
              <div className="flex items-center space-x-4 mt-2 text-xs">
                <span className="flex items-center space-x-1">
                  <Target className="w-3 h-3" />
                  <span>{entry.stats.bountiesWon}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Code className="w-3 h-3" />
                  <span>{entry.stats.codeSubmissions}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Flame className="w-3 h-3" />
                  <span>{entry.stats.streak}d</span>
                </span>
              </div>
            </>
          )}
          
          {activeTab === 'bounty-hunters' && (
            <>
              <div className="text-2xl font-bold text-green-400">{entry.stats.bountiesWon}</div>
              <div className="text-sm text-gray-400">Bounties Won</div>
              <div className="flex items-center space-x-4 mt-2 text-xs">
                <span>{entry.stats.successRate}% success</span>
                <span>{entry.stats.avgResponseTime} avg</span>
              </div>
            </>
          )}
          
          {activeTab === 'code-creators' && (
            <>
              <div className="text-2xl font-bold text-red-400">{entry.stats.codeSubmissions}</div>
              <div className="text-sm text-gray-400">Horrors Created</div>
              <div className="flex items-center space-x-4 mt-2 text-xs">
                <span>${entry.stats.avgBounty} avg</span>
                <span>{entry.stats.solveRate}% solved</span>
              </div>
            </>
          )}
        </div>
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
            <span>Leaderboard</span>
          </h1>
          <p className="text-gray-400 text-lg">See who rules the chaos kingdom</p>
        </div>
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <p className="text-2xl font-bold text-yellow-400">#{user.level}</p>
            <p className="text-sm text-gray-400">Your Rank</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-green-400">{user.stats.streakDays}</p>
            <p className="text-sm text-gray-400">Day Streak</p>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900 border border-yellow-400/20 rounded-lg p-6 text-center">
          <Crown className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-yellow-400 mb-1">1,234</div>
          <div className="text-sm text-gray-400">Total Players</div>
        </div>
        <div className="bg-gray-900 border border-green-400/20 rounded-lg p-6 text-center">
          <DollarSign className="w-8 h-8 text-green-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-green-400 mb-1">$2.5M</div>
          <div className="text-sm text-gray-400">Total Earned</div>
        </div>
        <div className="bg-gray-900 border border-red-400/20 rounded-lg p-6 text-center">
          <Code className="w-8 h-8 text-red-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-red-400 mb-1">15,678</div>
          <div className="text-sm text-gray-400">Code Horrors</div>
        </div>
        <div className="bg-gray-900 border border-blue-400/20 rounded-lg p-6 text-center">
          <Target className="w-8 h-8 text-blue-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-blue-400 mb-1">12,345</div>
          <div className="text-sm text-gray-400">Bounties Hunted</div>
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Tabs */}
          <div className="flex flex-wrap gap-1 bg-gray-800 rounded-lg p-1">
            {[
              { id: 'overall', label: 'Overall', icon: Trophy },
              { id: 'bounty-hunters', label: 'Bounty Hunters', icon: Target },
              { id: 'code-creators', label: 'Code Creators', icon: Skull },
              { id: 'monthly', label: 'This Month', icon: Calendar }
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
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search players..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Time Filter */}
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-green-400 focus:outline-none"
          >
            <option value="all-time">All Time</option>
            <option value="this-year">This Year</option>
            <option value="this-month">This Month</option>
            <option value="this-week">This Week</option>
          </select>
        </div>

        {/* Category Description */}
        <div className="mb-6 p-4 bg-gray-800 rounded-lg">
          {activeTab === 'overall' && (
            <p className="text-gray-300">
              <Trophy className="w-5 h-5 inline mr-2 text-yellow-400" />
              Overall ranking based on total earnings, bounties won, and code submissions
            </p>
          )}
          {activeTab === 'bounty-hunters' && (
            <p className="text-gray-300">
              <Target className="w-5 h-5 inline mr-2 text-green-400" />
              Top bounty hunters ranked by successful fixes and earnings
            </p>
          )}
          {activeTab === 'code-creators' && (
            <p className="text-gray-300">
              <Skull className="w-5 h-5 inline mr-2 text-red-400" />
              Masters of chaos ranked by horror submissions and bounties created
            </p>
          )}
          {activeTab === 'monthly' && (
            <p className="text-gray-300">
              <Calendar className="w-5 h-5 inline mr-2 text-blue-400" />
              This month's top performers across all categories
            </p>
          )}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="space-y-4">
        {filteredLeaderboard.map((entry, index) => (
          <LeaderboardEntry 
            key={entry.user.id} 
            entry={entry} 
            isCurrentUser={entry.user.id === user.id}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredLeaderboard.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-400 mb-2">No Players Found</h3>
          <p className="text-gray-500 mb-6">Try adjusting your search or check back later</p>
          <button
            onClick={() => setSearchTerm('')}
            className="bg-green-400 text-black px-6 py-3 rounded-lg hover:bg-green-300 transition-colors font-bold"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Achievement Showcase */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
          <Star className="w-6 h-6 text-yellow-400" />
          <span>Hall of Fame</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-gray-800 rounded-lg">
            <Crown className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold mb-2">Chaos Emperor</h3>
            <p className="text-gray-400 text-sm mb-3">CodeNecromancer</p>
            <p className="text-xs text-gray-500">Highest overall score this year</p>
          </div>
          <div className="text-center p-6 bg-gray-800 rounded-lg">
            <Zap className="w-12 h-12 text-blue-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold mb-2">Speed Demon</h3>
            <p className="text-gray-400 text-sm mb-3">BugSlayer9000</p>
            <p className="text-xs text-gray-500">Fastest average response time</p>
          </div>
          <div className="text-center p-6 bg-gray-800 rounded-lg">
            <Skull className="w-12 h-12 text-red-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold mb-2">Horror Master</h3>
            <p className="text-gray-400 text-sm mb-3">ChaosCreator</p>
            <p className="text-xs text-gray-500">Most cursed code submissions</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;