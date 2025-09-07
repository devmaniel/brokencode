export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  level: number;
  xp: number;
  balance: number;
  totalEarned: number;
  rank: string;
  badges: Badge[];
  joinedAt: string;
  stats: UserStats;
}

export interface UserStats {
  codeSubmissions: number;
  bountiesHunted: number;
  successfulFixes: number;
  totalVotes: number;
  averageRating: number;
  streakDays: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: string;
  category: 'code-creator' | 'bounty-hunter' | 'community' | 'achievement';
}

export interface CodeSubmission {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  author: User;
  bounty: number;
  votes: number;
  userVote?: 'up' | 'down';
  status: 'open' | 'in_progress' | 'solved' | 'closed';
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare';
  tags: string[];
  createdAt: string;
  updatedAt: string;
  solutions: Solution[];
  comments: Comment[];
  views: number;
}

export interface Solution {
  id: string;
  author: User;
  code: string;
  description: string;
  explanation: string;
  votes: number;
  userVote?: 'up' | 'down';
  status: 'pending' | 'accepted' | 'rejected' | 'under_review';
  createdAt: string;
  submittedAt: string;
  reviewedAt?: string;
  bountyAwarded?: number;
  isEditable: boolean;
  submissionId: string;
  creatorComment?: string;
  testCases?: string;
  improvements?: string;
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  votes: number;
  userVote?: 'up' | 'down';
  createdAt: string;
  replies: Comment[];
}

export interface Transaction {
  id: string;
  type: 'bounty_earned' | 'bounty_posted' | 'withdrawal' | 'deposit';
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
  relatedSubmission?: string;
}

export interface Notification {
  id: string;
  type: 'bounty_won' | 'solution_submitted' | 'comment_reply' | 'badge_earned' | 'level_up';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  timeLimit: number; // in minutes
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare';
  participants: number;
  prize: number;
  startTime: string;
  endTime: string;
  status: 'upcoming' | 'active' | 'completed';
}