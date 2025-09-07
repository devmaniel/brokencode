import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Lock,
  Bell,
  CreditCard,
  Download,
  Upload,
  Eye,
  EyeOff,
  Save,
  Trash2,
  Shield,
  Globe,
  Smartphone,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Filter,
  Search,
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  Clock,
  X
} from 'lucide-react';
import { User, Transaction } from '../types';

interface UserSettingsProps {
  user: User;
  onUpdateUser: (user: User) => void;
}

const UserSettings: React.FC<UserSettingsProps> = ({ user, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: user.username,
    email: user.email,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    notifications: {
      email: true,
      push: true,
      bountyWon: true,
      newComments: true,
      badgeEarned: true,
      levelUp: true,
      weeklyDigest: false
    },
    privacy: {
      profilePublic: true,
      showStats: true,
      showBadges: true,
      showEarnings: false
    }
  });

  // Mock transaction data
  const mockTransactions: Transaction[] = [
    {
      id: '1',
      type: 'bounty_earned',
      amount: 150.00,
      description: 'Bounty earned for fixing "The Infinite Loop of Doom"',
      status: 'completed',
      createdAt: '2024-01-20T10:30:00Z',
      relatedSubmission: '1'
    },
    {
      id: '2',
      type: 'bounty_posted',
      amount: -200.00,
      description: 'Posted bounty for "Null Pointer Paradise"',
      status: 'completed',
      createdAt: '2024-01-19T15:30:00Z',
      relatedSubmission: '2'
    },
    {
      id: '3',
      type: 'withdrawal',
      amount: -500.00,
      description: 'Withdrawal to PayPal account',
      status: 'completed',
      createdAt: '2024-01-18T12:00:00Z'
    },
    {
      id: '4',
      type: 'bounty_earned',
      amount: 75.00,
      description: 'Bounty earned for fixing "CSS From Hell"',
      status: 'completed',
      createdAt: '2024-01-17T09:15:00Z',
      relatedSubmission: '3'
    },
    {
      id: '5',
      type: 'deposit',
      amount: 1000.00,
      description: 'Account funding via credit card',
      status: 'completed',
      createdAt: '2024-01-15T14:20:00Z'
    },
    {
      id: '6',
      type: 'bounty_earned',
      amount: 300.00,
      description: 'Bounty earned for fixing "SQL Injection Playground"',
      status: 'pending',
      createdAt: '2024-01-14T11:45:00Z',
      relatedSubmission: '4'
    }
  ];

  const [transactionFilter, setTransactionFilter] = useState('all');
  const [transactionSearch, setTransactionSearch] = useState('');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Globe },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'transactions', label: 'Transactions', icon: DollarSign }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNestedChange = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleSave = () => {
    // Update user data
    const updatedUser = {
      ...user,
      username: formData.username,
      email: formData.email
    };
    onUpdateUser(updatedUser);
    // Show success message
    alert('Settings saved successfully!');
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'bounty_earned': return <ArrowUpRight className="w-4 h-4 text-green-400" />;
      case 'bounty_posted': return <ArrowDownLeft className="w-4 h-4 text-red-400" />;
      case 'withdrawal': return <ArrowDownLeft className="w-4 h-4 text-red-400" />;
      case 'deposit': return <ArrowUpRight className="w-4 h-4 text-green-400" />;
      default: return <DollarSign className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'bounty_earned':
      case 'deposit':
        return 'text-green-400';
      case 'bounty_posted':
      case 'withdrawal':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'failed': return <X className="w-4 h-4 text-red-400" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const filteredTransactions = mockTransactions.filter(transaction => {
    const matchesFilter = transactionFilter === 'all' || transaction.type === transactionFilter;
    const matchesSearch = transaction.description.toLowerCase().includes(transactionSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Account Settings</h1>
        <p className="text-gray-400 text-lg">Manage your account preferences and security</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                  activeTab === tab.id
                    ? 'bg-green-400/20 text-green-400 border border-green-400/30'
                    : 'text-gray-400 hover:text-green-400 hover:bg-gray-800'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-8">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Profile Information</h2>
                  <p className="text-gray-400 mb-6">Update your account details and profile information</p>
                </div>

                <div className="flex items-center space-x-6 mb-8">
                  <div className="relative">
                    <img
                      src={user.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
                      alt={user.username}
                      className="w-20 h-20 rounded-full border-2 border-gray-600"
                    />
                    <button className="absolute bottom-0 right-0 bg-green-400 text-black p-2 rounded-full hover:bg-green-300 transition-colors">
                      <Upload className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{user.username}</h3>
                    <p className="text-gray-400">{user.rank}</p>
                    <p className="text-sm text-green-400">Level {user.level} • {user.xp} XP</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <UserIcon className="w-4 h-4 inline mr-2" />
                      Username
                    </label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => handleInputChange('username', e.target.value)}
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-green-400 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Mail className="w-4 h-4 inline mr-2" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-green-400 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-800 rounded-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">{user.stats.codeSubmissions}</div>
                    <div className="text-xs text-gray-400">Submissions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-400">{user.stats.bountiesHunted}</div>
                    <div className="text-xs text-gray-400">Bounties Hunted</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-400">{user.stats.successfulFixes}</div>
                    <div className="text-xs text-gray-400">Successful Fixes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">{user.badges.length}</div>
                    <div className="text-xs text-gray-400">Badges Earned</div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Security Settings</h2>
                  <p className="text-gray-400 mb-6">Manage your password and security preferences</p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Lock className="w-4 h-4 inline mr-2" />
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={formData.currentPassword}
                        onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 pr-12 text-white focus:border-green-400 focus:outline-none transition-colors"
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={formData.newPassword}
                        onChange={(e) => handleInputChange('newPassword', e.target.value)}
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-green-400 focus:outline-none transition-colors"
                        placeholder="Enter new password"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Confirm New Password</label>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-green-400 focus:outline-none transition-colors"
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>

                  <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-400 mb-1">Password Requirements</h4>
                        <ul className="text-sm text-gray-300 space-y-1">
                          <li>• At least 8 characters long</li>
                          <li>• Include uppercase and lowercase letters</li>
                          <li>• Include at least one number</li>
                          <li>• Include at least one special character</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-bold">Two-Factor Authentication</h3>
                    <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                      <div>
                        <h4 className="font-medium">SMS Authentication</h4>
                        <p className="text-sm text-gray-400">Receive codes via SMS</p>
                      </div>
                      <button className="bg-green-400 text-black px-4 py-2 rounded font-bold hover:bg-green-300 transition-colors">
                        Enable
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                      <div>
                        <h4 className="font-medium">Authenticator App</h4>
                        <p className="text-sm text-gray-400">Use Google Authenticator or similar</p>
                      </div>
                      <button className="bg-gray-600 text-gray-300 px-4 py-2 rounded font-bold">
                        Setup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Notification Preferences</h2>
                  <p className="text-gray-400 mb-6">Choose how you want to be notified</p>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold mb-4">Delivery Methods</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Mail className="w-5 h-5 text-blue-400" />
                          <div>
                            <h4 className="font-medium">Email Notifications</h4>
                            <p className="text-sm text-gray-400">Receive notifications via email</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.notifications.email}
                            onChange={(e) => handleNestedChange('notifications', 'email', e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-400"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Smartphone className="w-5 h-5 text-green-400" />
                          <div>
                            <h4 className="font-medium">Push Notifications</h4>
                            <p className="text-sm text-gray-400">Receive push notifications in browser</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.notifications.push}
                            onChange={(e) => handleNestedChange('notifications', 'push', e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-400"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold mb-4">Notification Types</h3>
                    <div className="space-y-4">
                      {[
                        { key: 'bountyWon', label: 'Bounty Won', description: 'When you win a bounty' },
                        { key: 'newComments', label: 'New Comments', description: 'When someone comments on your submissions' },
                        { key: 'badgeEarned', label: 'Badge Earned', description: 'When you unlock a new badge' },
                        { key: 'levelUp', label: 'Level Up', description: 'When you reach a new level' },
                        { key: 'weeklyDigest', label: 'Weekly Digest', description: 'Weekly summary of platform activity' }
                      ].map((notification) => (
                        <div key={notification.key} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                          <div>
                            <h4 className="font-medium">{notification.label}</h4>
                            <p className="text-sm text-gray-400">{notification.description}</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.notifications[notification.key]}
                              onChange={(e) => handleNestedChange('notifications', notification.key, e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-400"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Privacy Settings</h2>
                  <p className="text-gray-400 mb-6">Control what information is visible to others</p>
                </div>

                <div className="space-y-4">
                  {[
                    { key: 'profilePublic', label: 'Public Profile', description: 'Make your profile visible to other users' },
                    { key: 'showStats', label: 'Show Statistics', description: 'Display your coding statistics on your profile' },
                    { key: 'showBadges', label: 'Show Badges', description: 'Display your earned badges on your profile' },
                    { key: 'showEarnings', label: 'Show Earnings', description: 'Display your total earnings publicly' }
                  ].map((setting) => (
                    <div key={setting.key} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                      <div>
                        <h4 className="font-medium">{setting.label}</h4>
                        <p className="text-sm text-gray-400">{setting.description}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.privacy[setting.key]}
                          onChange={(e) => handleNestedChange('privacy', setting.key, e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-400"></div>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="bg-red-400/10 border border-red-400/30 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-400 mb-1">Data Deletion</h4>
                      <p className="text-sm text-gray-300 mb-3">
                        Permanently delete your account and all associated data. This action cannot be undone.
                      </p>
                      <button className="bg-red-500 text-white px-4 py-2 rounded font-bold hover:bg-red-400 transition-colors">
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Billing Tab */}
            {activeTab === 'billing' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Billing & Balance</h2>
                  <p className="text-gray-400 mb-6">Manage your account balance and payment methods</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gray-800 p-6 rounded-lg border border-gray-600">
                    <div className="flex items-center space-x-3 mb-2">
                      <DollarSign className="w-6 h-6 text-green-400" />
                      <span className="text-sm text-gray-400">Available Balance</span>
                    </div>
                    <div className="text-3xl font-bold text-green-400">${user.balance.toFixed(2)}</div>
                  </div>

                  <div className="bg-gray-800 p-6 rounded-lg border border-gray-600">
                    <div className="flex items-center space-x-3 mb-2">
                      <ArrowUpRight className="w-6 h-6 text-blue-400" />
                      <span className="text-sm text-gray-400">Total Earned</span>
                    </div>
                    <div className="text-3xl font-bold text-blue-400">${user.totalEarned.toFixed(2)}</div>
                  </div>

                  <div className="bg-gray-800 p-6 rounded-lg border border-gray-600">
                    <div className="flex items-center space-x-3 mb-2">
                      <ArrowDownLeft className="w-6 h-6 text-yellow-400" />
                      <span className="text-sm text-gray-400">Pending</span>
                    </div>
                    <div className="text-3xl font-bold text-yellow-400">$300.00</div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <button className="flex-1 bg-green-400 text-black p-4 rounded-lg font-bold hover:bg-green-300 transition-colors flex items-center justify-center space-x-2">
                    <ArrowUpRight className="w-5 h-5" />
                    <span>Add Funds</span>
                  </button>
                  <button className="flex-1 bg-gray-800 border border-gray-600 text-green-400 p-4 rounded-lg font-bold hover:border-green-400 transition-colors flex items-center justify-center space-x-2">
                    <ArrowDownLeft className="w-5 h-5" />
                    <span>Withdraw</span>
                  </button>
                </div>

                <div>
                  <h3 className="text-lg font-bold mb-4">Payment Methods</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-600">
                      <div className="flex items-center space-x-3">
                        <CreditCard className="w-5 h-5 text-blue-400" />
                        <div>
                          <h4 className="font-medium">•••• •••• •••• 4242</h4>
                          <p className="text-sm text-gray-400">Expires 12/25</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-1 bg-green-400/20 text-green-400 text-xs rounded">Primary</span>
                        <button className="text-gray-400 hover:text-red-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <button className="w-full p-4 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-green-400 hover:text-green-400 transition-colors">
                      + Add Payment Method
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Transactions Tab */}
            {activeTab === 'transactions' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Transaction History</h2>
                  <p className="text-gray-400 mb-6">View all your account transactions</p>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search transactions..."
                        value={transactionSearch}
                        onChange={(e) => setTransactionSearch(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <select
                    value={transactionFilter}
                    onChange={(e) => setTransactionFilter(e.target.value)}
                    className="bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-green-400 focus:outline-none"
                  >
                    <option value="all">All Transactions</option>
                    <option value="bounty_earned">Bounties Earned</option>
                    <option value="bounty_posted">Bounties Posted</option>
                    <option value="withdrawal">Withdrawals</option>
                    <option value="deposit">Deposits</option>
                  </select>
                </div>

                {/* Transaction List */}
                <div className="space-y-4">
                  {filteredTransactions.map((transaction) => (
                    <div key={transaction.id} className="bg-gray-800 border border-gray-600 rounded-lg p-4 hover:border-gray-500 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-gray-700 rounded-full">
                            {getTransactionIcon(transaction.type)}
                          </div>
                          <div>
                            <h4 className="font-medium">{transaction.description}</h4>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-xs text-gray-400">
                                {new Date(transaction.createdAt).toLocaleDateString()}
                              </span>
                              <span className="text-xs text-gray-500">•</span>
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(transaction.status)}
                                <span className="text-xs text-gray-400 capitalize">{transaction.status}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-lg font-bold ${getTransactionColor(transaction.type)}`}>
                            {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                          </div>
                          {transaction.relatedSubmission && (
                            <button className="text-xs text-green-400 hover:text-green-300 transition-colors flex items-center space-x-1">
                              <span>View Submission</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Export */}
                <div className="flex justify-between items-center pt-6 border-t border-gray-700">
                  <p className="text-sm text-gray-400">
                    Showing {filteredTransactions.length} of {mockTransactions.length} transactions
                  </p>
                  <button className="flex items-center space-x-2 text-green-400 hover:text-green-300 transition-colors">
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="flex justify-end pt-6 border-t border-gray-700">
              <button
                onClick={handleSave}
                className="bg-green-400 text-black px-8 py-3 rounded-lg font-bold hover:bg-green-300 transition-colors flex items-center space-x-2"
              >
                <Save className="w-5 h-5" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSettings;