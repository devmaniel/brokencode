import React from 'react';
import {
  TrendingUp,
  DollarSign,
  Code,
  Target,
  Trophy,
  Zap,
  Clock,
  Star,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  MessageSquare,
  Calendar,
  Flame,
  Award,
  Activity,
  Users,
  ChevronRight
} from 'lucide-react';
import { User, CodeSubmission, Challenge } from '../types';

interface DashboardProps {
  user: User;
  onPageChange: (page: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onPageChange }) => {
  const [showEarnings, setShowEarnings] = React.useState(false);

  const recentSubmissions: CodeSubmission[] = [
    {
      id: '1',
      title: 'The Infinite Loop of Doom',
      description: 'A while loop that never ends... or does it?',
      code: 'while(true) { console.log("help"); }',
      language: 'JavaScript',
      author: user,
      bounty: 150,
      votes: 42,
      status: 'open',
      difficulty: 'medium',
      tags: ['infinite-loop', 'javascript', 'cursed'],
      createdAt: '2024-01-20T10:00:00Z',
      updatedAt: '2024-01-20T10:00:00Z',
      solutions: [],
      comments: [],
      views: 234
    },
    {
      id: '2',
      title: 'Null Pointer Paradise',
      description: 'Every reference is null, welcome to paradise',
      code: 'String str = null;\nSystem.out.println(str.length());',
      language: 'Java',
      author: user,
      bounty: 200,
      votes: 67,
      status: 'in_progress',
      difficulty: 'hard',
      tags: ['null-pointer', 'java', 'exception'],
      createdAt: '2024-01-19T15:30:00Z',
      updatedAt: '2024-01-19T15:30:00Z',
      solutions: [],
      comments: [],
      views: 456
    }
  ];

  const activeChallenges: Challenge[] = [
    {
      id: '1',
      title: 'Speed Debugging Championship',
      description: 'Fix 10 bugs in 30 minutes',
      timeLimit: 30,
      difficulty: 'hard',
      participants: 156,
      prize: 1000,
      startTime: '2024-01-21T18:00:00Z',
      endTime: '2024-01-21T18:30:00Z',
      status: 'upcoming'
    },
    {
      id: '2',
      title: 'Code Golf: Shortest Horror',
      description: 'Create the most cursed code in under 100 characters',
      timeLimit: 60,
      difficulty: 'medium',
      participants: 89,
      prize: 500,
      startTime: '2024-01-22T20:00:00Z',
      endTime: '2024-01-22T21:00:00Z',
      status: 'upcoming'
    }
  ];

  const StatCard = ({ icon: Icon, label, value, change, color = "green", showPrivacyToggle = false, isPrivate = false, onTogglePrivacy }: any) => {
    const colorClasses = {
      green: "text-green-400 border-green-400/20 bg-green-400/5",
      red: "text-red-400 border-red-400/20 bg-red-400/5",
      blue: "text-blue-400 border-blue-400/20 bg-blue-400/5",
      yellow: "text-yellow-400 border-yellow-400/20 bg-yellow-400/5"
    };

    return (
      <div className={`p-6 border rounded-xl hover:scale-105 transition-all duration-300 ${colorClasses[color]} backdrop-blur-sm`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${colorClasses[color]} border`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold font-mono">
                {isPrivate ? '••••••' : value}
              </div>
              <div className="text-sm opacity-75 font-medium">{label}</div>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2">
            {showPrivacyToggle && (
              <button
                onClick={onTogglePrivacy}
                className="p-1 hover:bg-gray-800 rounded transition-colors"
                title={isPrivate ? "Show earnings" : "Hide earnings"}
              >
                {isPrivate ? (
                  <Eye className="w-4 h-4 text-gray-400 hover:text-green-400" />
                ) : (
                  <EyeOff className="w-4 h-4 text-gray-400 hover:text-green-400" />
                )}
              </button>
            )}
            {change && (
              <div className={`flex items-center space-x-1 text-sm ${change > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {change > 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                <span>{Math.abs(change)}%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ActivityItem = ({ icon: Icon, title, description, time, color = "green" }: any) => {
    const colorClasses = {
      green: "text-green-400 bg-green-400/10",
      red: "text-red-400 bg-red-400/10",
      blue: "text-blue-400 bg-blue-400/10",
      yellow: "text-yellow-400 bg-yellow-400/10"
    };

    return (
      <div className="flex items-start space-x-3 p-3 hover:bg-gray-800/30 rounded-lg transition-colors">
        <div className={`p-2 rounded-full ${colorClasses[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm">{title}</p>
          <p className="text-xs text-gray-400 mt-1 line-clamp-1">{description}</p>
          <p className="text-xs text-gray-500 mt-1">{time}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, <span className="text-green-400">{user.username}</span>
          </h1>
          <p className="text-gray-400">Ready to cause some chaos today?</p>
        </div>
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <button
              onClick={() => setShowEarnings(!showEarnings)}
              className="flex items-center space-x-2 text-green-400 hover:text-green-300 transition-colors"
            >
              <DollarSign className="w-5 h-5" />
              <span className="text-xl font-bold">
                {showEarnings ? user.balance.toFixed(2) : '••••••'}
              </span>
              {showEarnings ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <p className="text-sm text-gray-400">Available Balance</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-yellow-400">#{user.level}</p>
            <p className="text-sm text-gray-400">{user.rank}</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={DollarSign} 
          label="Total Earned" 
          value={`$${user.totalEarned.toLocaleString()}`} 
          change={12}
          color="green"
          showPrivacyToggle={true}
          isPrivate={!showEarnings}
          onTogglePrivacy={() => setShowEarnings(!showEarnings)}
        />
        <StatCard 
          icon={Code} 
          label="Code Submissions" 
          value={user.stats.codeSubmissions} 
          change={8}
          color="blue" 
        />
        <StatCard 
          icon={Target} 
          label="Bounties Hunted" 
          value={user.stats.bountiesHunted} 
          change={-3}
          color="red" 
        />
        <StatCard 
          icon={Flame} 
          label="Current Streak" 
          value={`${user.stats.streakDays} days`} 
          change={15}
          color="yellow" 
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Your Recent Submissions */}
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center space-x-2">
                <Code className="w-5 h-5 text-green-400" />
                <span>Your Recent Horrors</span>
              </h2>
              <button 
                onClick={() => onPageChange('submit')}
                className="flex items-center space-x-1 text-green-400 hover:text-green-300 transition-colors text-sm"
              >
                <span>Submit New</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-4">
              {recentSubmissions.map((submission) => (
                <div key={submission.id} className="bg-gray-800/50 border border-gray-600 rounded-lg p-4 hover:border-green-400/50 transition-all duration-200">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold">{submission.title}</h3>
                      <p className="text-gray-400 text-sm mt-1 line-clamp-1">{submission.description}</p>
                    </div>
                    <div className="flex items-center space-x-4 text-sm ml-4">
                      <div className="flex items-center space-x-1 text-green-400">
                        <DollarSign className="w-4 h-4" />
                        <span className="font-mono">{submission.bounty}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-blue-400">
                        <ArrowUp className="w-4 h-4" />
                        <span className="font-mono">{submission.votes}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-gray-400">
                        <Eye className="w-4 h-4" />
                        <span className="font-mono">{submission.views}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded text-xs font-mono ${
                        submission.status === 'open' ? 'bg-green-400/20 text-green-400' :
                        submission.status === 'in_progress' ? 'bg-yellow-400/20 text-yellow-400' :
                        'bg-gray-400/20 text-gray-400'
                      }`}>
                        {submission.status.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">{submission.language}</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(submission.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Challenges */}
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                <span>Active Challenges</span>
              </h2>
              <button 
                onClick={() => onPageChange('challenges')}
                className="flex items-center space-x-1 text-yellow-400 hover:text-yellow-300 transition-colors text-sm"
              >
                <span>View All</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-4">
              {activeChallenges.map((challenge) => (
                <div key={challenge.id} className="bg-gray-800/50 border border-gray-600 rounded-lg p-4 hover:border-yellow-400/50 transition-all duration-200">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold">{challenge.title}</h3>
                      <p className="text-gray-400 text-sm mt-1 line-clamp-1">{challenge.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-yellow-400 font-bold">${challenge.prize}</div>
                      <div className="text-xs text-gray-400">{challenge.participants} participants</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1 text-sm text-gray-400">
                        <Clock className="w-4 h-4" />
                        <span>{challenge.timeLimit}min</span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded ${
                        challenge.difficulty === 'easy' ? 'bg-green-400/20 text-green-400' :
                        challenge.difficulty === 'medium' ? 'bg-yellow-400/20 text-yellow-400' :
                        'bg-red-400/20 text-red-400'
                      }`}>
                        {challenge.difficulty}
                      </span>
                    </div>
                    <button className="bg-yellow-400 text-black px-4 py-2 rounded text-sm font-bold hover:bg-yellow-300 transition-colors">
                      Join Challenge
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Activity Feed */}
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Activity className="w-5 h-5 text-green-400" />
              <span>Recent Activity</span>
            </h3>
            
            <div className="space-y-1">
              <ActivityItem
                icon={DollarSign}
                title="Bounty Earned"
                description="Fixed 'The Infinite Loop of Doom'"
                time="2 hours ago"
                color="green"
              />
              <ActivityItem
                icon={Award}
                title="Badge Unlocked"
                description="Earned 'Null Pointer Ninja'"
                time="1 day ago"
                color="yellow"
              />
              <ActivityItem
                icon={Code}
                title="Code Submitted"
                description="Posted 'Array Index Nightmare'"
                time="2 days ago"
                color="blue"
              />
              <ActivityItem
                icon={MessageSquare}
                title="Comment Received"
                description="Someone replied to your solution"
                time="3 days ago"
                color="blue"
              />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
            
            <div className="space-y-3">
              <button 
                onClick={() => onPageChange('submit')}
                className="w-full bg-red-500/90 hover:bg-red-500 text-white p-3 rounded-lg transition-all duration-200 flex items-center space-x-2 backdrop-blur-sm"
              >
                <Code className="w-5 h-5" />
                <span>Submit Horror</span>
              </button>
              <button 
                onClick={() => onPageChange('hunt')}
                className="w-full bg-green-400/90 hover:bg-green-400 text-black p-3 rounded-lg transition-all duration-200 flex items-center space-x-2 backdrop-blur-sm"
              >
                <Target className="w-5 h-5" />
                <span>Hunt Bounties</span>
              </button>
              <button 
                onClick={() => onPageChange('challenges')}
                className="w-full bg-yellow-400/90 hover:bg-yellow-400 text-black p-3 rounded-lg transition-all duration-200 flex items-center space-x-2 backdrop-blur-sm"
              >
                <Trophy className="w-5 h-5" />
                <span>Join Challenge</span>
              </button>
            </div>
          </div>

          {/* Achievement Progress */}
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-400" />
              <span>Next Achievement</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Code Master</span>
                  <span className="text-xs text-gray-400 font-mono">8/10</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full transition-all duration-500" style={{ width: '80%' }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-1">Submit 2 more code horrors</p>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Bounty Hunter</span>
                  <span className="text-xs text-gray-400 font-mono">15/25</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 h-2 rounded-full transition-all duration-500" style={{ width: '60%' }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-1">Hunt 10 more bounties</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;