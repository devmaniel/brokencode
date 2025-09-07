import React, { useState } from 'react';
import {
  Users,
  MessageSquare,
  Heart,
  Share2,
  Bookmark,
  TrendingUp,
  Clock,
  Star,
  Award,
  Code,
  Target,
  Trophy,
  Flame,
  Plus,
  Search,
  Filter,
  Send,
  Image,
  Link,
  Smile,
  MoreHorizontal,
  ThumbsUp,
  ThumbsDown,
  Reply,
  Flag
} from 'lucide-react';
import { User } from '../types';

interface CommunityProps {
  user: User;
  onPageChange: (page: string) => void;
}

interface Post {
  id: string;
  author: {
    username: string;
    avatar: string;
    level: number;
    rank: string;
    badges: string[];
  };
  content: string;
  type: 'discussion' | 'showcase' | 'help' | 'meme';
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  tags: string[];
  isLiked?: boolean;
  isBookmarked?: boolean;
  codeSnippet?: string;
  language?: string;
}

const Community: React.FC<CommunityProps> = ({ user, onPageChange }) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'discussions' | 'showcase' | 'help'>('feed');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [newPostContent, setNewPostContent] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);

  const mockPosts: Post[] = [
    {
      id: '1',
      author: {
        username: 'CodeNecromancer',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
        level: 89,
        rank: 'Chaos Overlord',
        badges: ['🏆', '💀', '⚡', '🔥', '👑']
      },
      content: 'Just fixed a 500-line function that had 47 nested if statements. The original author must have been possessed by demons. Here\'s the before and after:',
      type: 'showcase',
      timestamp: '2024-01-20T14:30:00Z',
      likes: 234,
      comments: 45,
      shares: 12,
      tags: ['refactoring', 'javascript', 'nightmare'],
      isLiked: true,
      codeSnippet: `// Before: The Horror
if (user) {
  if (user.age) {
    if (user.age > 18) {
      if (user.country) {
        if (user.country === 'US') {
          // ... 40 more levels of hell
        }
      }
    }
  }
}

// After: Clean & Simple
const isEligibleUser = user?.age > 18 && user?.country === 'US';`,
      language: 'javascript'
    },
    {
      id: '2',
      author: {
        username: 'BugSlayer9000',
        avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
        level: 76,
        rank: 'Bug Exterminator',
        badges: ['🎯', '⚡', '🔥', '🛡️']
      },
      content: 'PSA: Always check your null pointers, folks! Just spent 3 hours debugging a production issue that could have been prevented with a simple null check. The bounty was worth it though! 💰',
      type: 'discussion',
      timestamp: '2024-01-20T12:15:00Z',
      likes: 156,
      comments: 28,
      shares: 8,
      tags: ['debugging', 'java', 'production'],
      isBookmarked: true
    },
    {
      id: '3',
      author: {
        username: 'CSSWizard',
        avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=150',
        level: 45,
        rank: 'Style Master',
        badges: ['🎨', '⚡']
      },
      content: 'Need help with a CSS positioning nightmare! I have a div that needs to be centered both horizontally and vertically, but it keeps floating to Mars. Any CSS gurus out there?',
      type: 'help',
      timestamp: '2024-01-20T10:45:00Z',
      likes: 89,
      comments: 67,
      shares: 3,
      tags: ['css', 'help', 'positioning']
    },
    {
      id: '4',
      author: {
        username: 'MemoryLeaker',
        avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
        level: 65,
        rank: 'Resource Destroyer',
        badges: ['💀', '🔥']
      },
      content: 'When you finally fix that memory leak that\'s been haunting production for months 😤',
      type: 'meme',
      timestamp: '2024-01-20T09:20:00Z',
      likes: 445,
      comments: 23,
      shares: 67,
      tags: ['meme', 'memory-leak', 'victory']
    }
  ];

  const filteredPosts = mockPosts.filter(post => {
    const matchesTab = activeTab === 'feed' || post.type === activeTab;
    const matchesSearch = post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.author.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = selectedFilter === 'all' || post.tags.includes(selectedFilter);
    
    return matchesTab && matchesSearch && matchesFilter;
  });

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'showcase': return <Trophy className="w-4 h-4 text-yellow-400" />;
      case 'help': return <Target className="w-4 h-4 text-blue-400" />;
      case 'meme': return <Smile className="w-4 h-4 text-purple-400" />;
      default: return <MessageSquare className="w-4 h-4 text-green-400" />;
    }
  };

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'showcase': return 'bg-yellow-400/20 text-yellow-400 border-yellow-400/30';
      case 'help': return 'bg-blue-400/20 text-blue-400 border-blue-400/30';
      case 'meme': return 'bg-purple-400/20 text-purple-400 border-purple-400/30';
      default: return 'bg-green-400/20 text-green-400 border-green-400/30';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now.getTime() - time.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const PostCard = ({ post }: { post: Post }) => (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 hover:border-green-400/50 transition-all duration-300">
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <img
            src={post.author.avatar}
            alt={post.author.username}
            className="w-10 h-10 rounded-full border border-gray-600"
          />
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold">{post.author.username}</h3>
              <span className="text-xs text-gray-400">Level {post.author.level}</span>
              <span className={`px-2 py-1 rounded text-xs font-mono border ${getPostTypeColor(post.type)}`}>
                {post.type.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs text-gray-500">{post.author.rank}</span>
              <div className="flex space-x-1">
                {post.author.badges.slice(0, 3).map((badge, index) => (
                  <span key={index} className="text-sm">{badge}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-gray-400">
          <Clock className="w-4 h-4" />
          <span className="text-sm">{formatTimeAgo(post.timestamp)}</span>
          <button className="p-1 hover:bg-gray-800 rounded transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-gray-300 leading-relaxed">{post.content}</p>
        
        {/* Code Snippet */}
        {post.codeSnippet && (
          <div className="mt-4 bg-gray-800 border border-gray-600 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Code className="w-4 h-4 text-green-400" />
              <span className="text-sm text-gray-300 font-mono">{post.language}</span>
            </div>
            <pre className="text-sm text-green-400 font-mono overflow-x-auto">
              <code>{post.codeSnippet}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {post.tags.map((tag) => (
          <span key={tag} className="px-2 py-1 bg-gray-800 text-gray-400 text-xs rounded">
            #{tag}
          </span>
        ))}
      </div>

      {/* Post Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
        <div className="flex items-center space-x-6">
          <button className={`flex items-center space-x-2 transition-colors ${
            post.isLiked ? 'text-red-400' : 'text-gray-400 hover:text-red-400'
          }`}>
            <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
            <span className="text-sm font-mono">{post.likes}</span>
          </button>
          
          <button className="flex items-center space-x-2 text-gray-400 hover:text-blue-400 transition-colors">
            <MessageSquare className="w-5 h-5" />
            <span className="text-sm font-mono">{post.comments}</span>
          </button>
          
          <button className="flex items-center space-x-2 text-gray-400 hover:text-green-400 transition-colors">
            <Share2 className="w-5 h-5" />
            <span className="text-sm font-mono">{post.shares}</span>
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <button className={`p-2 rounded transition-colors ${
            post.isBookmarked ? 'text-yellow-400' : 'text-gray-400 hover:text-yellow-400'
          }`}>
            <Bookmark className={`w-5 h-5 ${post.isBookmarked ? 'fill-current' : ''}`} />
          </button>
          <button className="p-2 text-gray-400 hover:text-red-400 rounded transition-colors">
            <Flag className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center space-x-3">
            <Users className="w-10 h-10 text-blue-400" />
            <span>Community</span>
          </h1>
          <p className="text-gray-400 text-lg">Connect with fellow chaos creators and bounty hunters</p>
        </div>
        <button
          onClick={() => setShowNewPost(!showNewPost)}
          className="bg-green-400 text-black px-6 py-3 rounded-lg font-bold hover:bg-green-300 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>New Post</span>
        </button>
      </div>

      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900 border border-blue-400/20 rounded-lg p-6 text-center">
          <Users className="w-8 h-8 text-blue-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-blue-400 mb-1">12,345</div>
          <div className="text-sm text-gray-400">Active Members</div>
        </div>
        <div className="bg-gray-900 border border-green-400/20 rounded-lg p-6 text-center">
          <MessageSquare className="w-8 h-8 text-green-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-green-400 mb-1">45,678</div>
          <div className="text-sm text-gray-400">Posts Today</div>
        </div>
        <div className="bg-gray-900 border border-yellow-400/20 rounded-lg p-6 text-center">
          <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-yellow-400 mb-1">8,901</div>
          <div className="text-sm text-gray-400">Solutions Shared</div>
        </div>
        <div className="bg-gray-900 border border-purple-400/20 rounded-lg p-6 text-center">
          <Flame className="w-8 h-8 text-purple-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-purple-400 mb-1">234</div>
          <div className="text-sm text-gray-400">Online Now</div>
        </div>
      </div>

      {/* New Post Form */}
      {showNewPost && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">Create New Post</h2>
          <div className="space-y-4">
            <textarea
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder="Share your thoughts, code, or ask for help..."
              rows={4}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors resize-none"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-2 text-gray-400 hover:text-green-400 transition-colors">
                  <Code className="w-5 h-5" />
                  <span>Add Code</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-400 hover:text-blue-400 transition-colors">
                  <Image className="w-5 h-5" />
                  <span>Add Image</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-400 hover:text-purple-400 transition-colors">
                  <Link className="w-5 h-5" />
                  <span>Add Link</span>
                </button>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowNewPost(false)}
                  className="px-4 py-2 text-gray-400 hover:text-red-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  disabled={!newPostContent.trim()}
                  className={`px-6 py-2 rounded-lg font-bold transition-colors flex items-center space-x-2 ${
                    newPostContent.trim()
                      ? 'bg-green-400 text-black hover:bg-green-300'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  <span>Post</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs and Filters */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-800 rounded-lg p-1">
            {[
              { id: 'feed', label: 'Feed', icon: TrendingUp },
              { id: 'discussions', label: 'Discussions', icon: MessageSquare },
              { id: 'showcase', label: 'Showcase', icon: Trophy },
              { id: 'help', label: 'Help', icon: Target }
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
                placeholder="Search posts, users, or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Filter */}
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-green-400 focus:outline-none"
          >
            <option value="all">All Tags</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="css">CSS</option>
            <option value="debugging">Debugging</option>
            <option value="help">Help</option>
            <option value="meme">Memes</option>
          </select>
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {filteredPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {/* Empty State */}
      {filteredPosts.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-400 mb-2">No Posts Found</h3>
          <p className="text-gray-500 mb-6">Try adjusting your search or filters</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedFilter('all');
              setActiveTab('feed');
            }}
            className="bg-green-400 text-black px-6 py-3 rounded-lg hover:bg-green-300 transition-colors font-bold"
          >
            View All Posts
          </button>
        </div>
      )}

      {/* Load More */}
      {filteredPosts.length > 0 && (
        <div className="text-center pt-8">
          <button className="bg-gray-800 border border-gray-600 text-green-400 px-8 py-3 rounded-lg hover:border-green-400 hover:bg-gray-700 transition-colors font-bold">
            Load More Posts
          </button>
        </div>
      )}

      {/* Trending Topics */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-green-400" />
          <span>Trending Topics</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          {[
            '#javascript', '#debugging', '#refactoring', '#css-hell', 
            '#memory-leaks', '#null-pointers', '#code-review', '#best-practices'
          ].map((tag) => (
            <button
              key={tag}
              onClick={() => setSearchTerm(tag.slice(1))}
              className="px-3 py-1 bg-gray-800 text-green-400 text-sm rounded-full hover:bg-gray-700 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Community;