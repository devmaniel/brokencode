import React, { useState, useEffect } from 'react';
import { 
  Bug, 
  Code, 
  Target, 
  Trophy, 
  Users, 
  Bell, 
  Settings, 
  LogOut,
  Menu,
  X,
  DollarSign,
  Zap,
  User,
  Home,
  Search,
  Plus,
  Gamepad2,
  Crown,
  Eye,
  EyeOff,
  Skull
} from 'lucide-react';
import { User as UserType, Notification } from '../types';
import ThemeToggle from './ThemeToggle';

interface LayoutProps {
  children: React.ReactNode;
  user: UserType | null;
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, currentPage, onPageChange, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [showBalance, setShowBalance] = useState(false);

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [currentPage]);

  const mockNotifications: Notification[] = [
    {
      id: '1',
      type: 'bounty_won',
      title: 'Bounty Won! 🎉',
      message: 'You earned $150 for fixing the "Infinite Loop of Doom"',
      read: false,
      createdAt: '2024-01-20T10:30:00Z',
      actionUrl: '/submissions/123'
    },
    {
      id: '2',
      type: 'badge_earned',
      title: 'New Badge Unlocked!',
      message: 'You earned the "Null Pointer Ninja" badge',
      read: false,
      createdAt: '2024-01-20T09:15:00Z'
    },
    {
      id: '3',
      type: 'comment_reply',
      title: 'New Comment',
      message: 'Someone replied to your solution',
      read: true,
      createdAt: '2024-01-19T16:45:00Z'
    }
  ];

  const navigation = [
    { 
      name: 'Dashboard', 
      icon: Home, 
      page: 'dashboard',
      section: 'main'
    },
    { 
      name: 'Hunt Bounties', 
      icon: Target, 
      page: 'hunt',
      section: 'main'
    },
    { 
      name: 'Submit Horror', 
      icon: Skull, 
      page: 'submit-horror',
      section: 'main'
    },
    { 
      name: 'Challenges', 
      icon: Gamepad2, 
      page: 'challenges',
      section: 'activity'
    },
    { 
      name: 'Leaderboard', 
      icon: Trophy, 
      page: 'leaderboard',
      section: 'activity'
    },
    { 
      name: 'Community', 
      icon: Users, 
      page: 'community',
      section: 'activity'
    },
    { 
      name: 'Premium', 
      icon: Crown, 
      page: 'premium',
      section: 'account'
    },
  ];

  const unreadCount = mockNotifications.filter(n => !n.read).length;

  const groupedNavigation = navigation.reduce((acc, item) => {
    if (!acc[item.section]) {
      acc[item.section] = [];
    }
    acc[item.section].push(item);
    return acc;
  }, {} as Record<string, typeof navigation>);

  const handlePageChange = (page: string) => {
    onPageChange(page);
    setSidebarOpen(false); // Close sidebar on mobile after navigation
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-green-400 font-sans">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo and Mobile Menu */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden text-gray-500 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors p-2"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              
              <button 
                onClick={() => handlePageChange('dashboard')}
                className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity"
              >
                <Bug className="w-7 h-7 text-red-500" />
                <div className="text-left">
                  <h1 className="text-lg font-bold leading-tight text-gray-900 dark:text-white">BrokenCode.Bounty</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-500 hidden sm:block leading-tight">Where bad code makes good money</p>
                </div>
              </button>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search cursed code..."
                  className="w-full bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-600 rounded-lg pl-10 pr-4 py-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* User Actions */}
            {user ? (
              <div className="flex items-center space-x-3">
                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Balance */}
                <div className="hidden sm:flex items-center space-x-2 bg-gray-100 dark:bg-gray-800/50 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setShowBalance(!showBalance)}
                    className="flex items-center space-x-1 text-green-500 dark:text-green-400 hover:text-green-600 dark:hover:text-green-300 transition-colors"
                  >
                    <DollarSign className="w-4 h-4" />
                    <span className="font-bold">
                      {showBalance ? `${user.balance.toFixed(2)}` : '••••••'}
                    </span>
                    {showBalance ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                </div>

                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    className="relative p-2 text-gray-500 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50">
                      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="font-bold text-gray-900 dark:text-white">Notifications</h3>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {mockNotifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                              !notification.read ? 'bg-gray-50 dark:bg-gray-800/30' : ''
                            }`}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0">
                                {notification.type === 'bounty_won' && <DollarSign className="w-5 h-5 text-green-500 dark:text-green-400" />}
                                {notification.type === 'badge_earned' && <Trophy className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />}
                                {notification.type === 'comment_reply' && <Users className="w-5 h-5 text-blue-500 dark:text-blue-400" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm text-gray-900 dark:text-white">{notification.title}</p>
                                <p className="text-gray-600 dark:text-gray-400 text-xs mt-1">{notification.message}</p>
                                <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                                  {new Date(notification.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full flex-shrink-0"></div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                        <button className="text-green-500 dark:text-green-400 hover:text-green-600 dark:hover:text-green-300 text-sm transition-colors">
                          Mark all as read
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* User Menu */}
                <div className="flex items-center space-x-2">
                  <img
                    src={user.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
                    alt={user.username}
                    className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600"
                  />
                  <div className="hidden lg:block">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{user.username}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Level {user.level}</p>
                  </div>
                  
                  {/* User Badges */}
                  <div className="hidden lg:flex items-center space-x-1">
                    {user.badges.slice(0, 3).map((badge, index) => (
                      <span 
                        key={badge.id} 
                        className="text-lg" 
                        title={badge.name}
                      >
                        {badge.icon}
                      </span>
                    ))}
                    {user.badges.length > 3 && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">+{user.badges.length - 3}</span>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange('settings')}
                    className="p-2 text-gray-500 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onLogout}
                    className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <ThemeToggle />
                <button className="text-green-500 dark:text-green-400 hover:text-green-600 dark:hover:text-green-300 transition-colors">
                  Login
                </button>
                <button className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-400 transition-colors font-bold">
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        {user && (
          <aside className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } md:translate-x-0 fixed md:static inset-y-0 left-0 z-30 w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-r border-gray-200 dark:border-gray-800 transition-transform duration-300 ease-in-out`}>
            
            {/* Navigation Sections */}
            <nav className="p-4 space-y-6">
              {/* Main Section */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wider mb-3 px-2">
                  Main
                </h3>
                <div className="space-y-1">
                  {groupedNavigation.main?.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => handlePageChange(item.page)}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                        currentPage === item.page
                          ? 'bg-green-100 dark:bg-green-400/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-400/30 shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <span className="font-medium">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity Section */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wider mb-3 px-2">
                  Activity
                </h3>
                <div className="space-y-1">
                  {groupedNavigation.activity?.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => handlePageChange(item.page)}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                        currentPage === item.page
                          ? 'bg-green-100 dark:bg-green-400/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-400/30 shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <span className="font-medium">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Account Section */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wider mb-3 px-2">
                  Account
                </h3>
                <div className="space-y-1">
                  {groupedNavigation.account?.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => handlePageChange(item.page)}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                        currentPage === item.page
                          ? 'bg-green-100 dark:bg-green-400/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-400/30 shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <span className="font-medium">{item.name}</span>
                      {item.page === 'premium' && (
                        <Crown className="w-4 h-4 text-yellow-500 dark:text-yellow-400 ml-auto" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </nav>

            {/* User Progress */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-800 mt-auto">
              <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Level Progress</span>
                  <span className="text-green-500 dark:text-green-400 font-mono">{user.level}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-green-600 dark:from-green-400 dark:to-green-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(user.xp / 15000) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  {user.xp.toLocaleString()} / 15,000 XP
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;