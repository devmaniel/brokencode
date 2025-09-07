import React, { useState, useEffect } from 'react';
import { 
  Bug, 
  DollarSign, 
  Trophy, 
  Users, 
  Zap, 
  Target,
  Skull,
  Heart,
  Coffee,
  Flame,
  Eye,
  EyeOff,
  Crown,
  Check,
  ArrowRight,
  Sparkles,
  Rocket,
  Star,
  ArrowUp
} from 'lucide-react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CodeBrowser from './components/CodeBrowser';
import CodeSubmissionForm from './components/CodeSubmissionForm';
import UserSettings from './components/UserSettings';
import PremiumTiers from './components/PremiumTiers';
import HuntBounties from './components/HuntBounties';
import Challenges from './components/Challenges';
import Leaderboard from './components/Leaderboard';
import Community from './components/Community';
import SubmitHorror from './components/SubmitHorror';
import ThemeToggle from './components/ThemeToggle';
import AuthModal from './components/AuthModal';
import CircleImageModal from './components/CircleImageModal';
import { useAuthState } from './hooks/useAuth';
import { useThemeState } from './hooks/useTheme';

const GlitchText = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <span className="absolute top-0 left-0 animate-pulse text-danger opacity-30" style={{ animationDelay: '0.1s' }}>
        {children}
      </span>
      <span className="absolute top-0 left-0 animate-pulse text-success opacity-20" style={{ animationDelay: '0.2s' }}>
        {children}
      </span>
    </span>
  );
};

const CodeBlock = ({ code, language, votes, bounty }: { code: string, language: string, votes: number, bounty: number }) => {
  return (
    <div className="bg-canvas-default border border-default rounded-xl overflow-hidden hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
      <div className="flex items-center justify-between p-4 bg-canvas-subtle border-b border-default">
        <div className="flex items-center space-x-3">
          <Bug className="w-5 h-5 text-success" />
          <span className="text-sm text-fg-default font-mono">{language}</span>
          <span className="text-xs bg-danger px-2 py-1 rounded-full text-white font-bold">CURSED</span>
        </div>
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <ArrowUp className="w-4 h-4 text-success cursor-pointer hover:opacity-80" />
            <span className="text-sm text-fg-default font-mono font-bold">{votes}</span>
          </div>
          <div className="flex items-center space-x-1 text-success">
            <DollarSign className="w-5 h-5" />
            <span className="font-mono font-bold text-lg">{bounty}</span>
          </div>
        </div>
      </div>
      <div className="p-6">
        <pre className="text-sm text-success font-mono leading-relaxed overflow-x-auto">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color = "green" }: { icon: any, label: string, value: string, color?: string }) => {
  const colorClasses = {
    green: "text-success border-github-light-success-muted dark:border-github-success-muted bg-github-light-success-subtle dark:bg-github-success-subtle",
    red: "text-danger border-github-light-danger-muted dark:border-github-danger-muted bg-github-light-danger-subtle dark:bg-github-danger-subtle",
    blue: "text-accent border-github-light-accent-muted dark:border-github-accent-muted bg-github-light-accent-subtle dark:bg-github-accent-subtle",
    yellow: "text-warning border-github-light-warning-muted dark:border-github-warning-muted bg-github-light-warning-subtle dark:bg-github-warning-subtle"
  };

  return (
    <div className={`p-6 border rounded-xl hover:scale-105 transition-transform duration-300 ${colorClasses[color]}`}>
      <div className="flex items-center space-x-4">
        <Icon className="w-8 h-8" />
        <div>
          <div className="text-3xl font-bold font-mono">{value}</div>
          <div className="text-sm opacity-75">{label}</div>
        </div>
      </div>
    </div>
  );
};

const PremiumCard = ({ tier, popular = false }: { tier: any, popular?: boolean }) => {
  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return {
          border: 'border-github-light-accent-muted dark:border-github-accent-muted',
          bg: 'bg-github-light-accent-subtle dark:bg-github-accent-subtle',
          text: 'text-accent',
          button: 'bg-accent hover:opacity-90 text-white',
          icon: 'text-accent'
        };
      case 'green':
        return {
          border: 'border-github-light-success-muted dark:border-github-success-muted',
          bg: 'bg-github-light-success-subtle dark:bg-github-success-subtle',
          text: 'text-success',
          button: 'bg-success hover:opacity-90 text-white',
          icon: 'text-success'
        };
      case 'purple':
        return {
          border: 'border-purple-200 dark:border-purple-400/30',
          bg: 'bg-purple-50 dark:bg-purple-400/5',
          text: 'text-purple-600 dark:text-purple-400',
          button: 'bg-purple-500 hover:bg-purple-400 text-white',
          icon: 'text-purple-600 dark:text-purple-400'
        };
      default:
        return {
          border: 'border-default',
          bg: 'bg-canvas-subtle',
          text: 'text-fg-muted',
          button: 'bg-canvas-subtle hover:opacity-90 text-fg-default',
          icon: 'text-fg-muted'
        };
    }
  };

  const colors = getColorClasses(tier.color);

  return (
    <div className={`relative bg-canvas-default border rounded-2xl p-8 hover:scale-105 transition-all duration-300 flex flex-col h-full ${
      popular 
        ? 'border-success shadow-lg shadow-success/20' 
        : colors.border
    }`}>
      {popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <div className="bg-success text-white px-6 py-2 rounded-full text-sm font-bold flex items-center space-x-1">
            <Star className="w-4 h-4" />
            <span>Most Popular</span>
          </div>
        </div>
      )}

      <div className="text-center mb-8">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${colors.bg}`}>
          <tier.icon className={`w-8 h-8 ${colors.icon}`} />
        </div>
        <h3 className="text-2xl font-bold mb-2 text-fg-default">{tier.name}</h3>
        <p className="text-fg-muted text-sm mb-6">{tier.description}</p>
        
        <div className="mb-6">
          <div className="flex items-baseline justify-center space-x-1">
            <span className="text-4xl font-bold text-fg-default">${tier.price}</span>
            <span className="text-fg-muted">/month</span>
          </div>
        </div>
      </div>

      <div className="flex-1 mb-8">
        <ul className="space-y-3">
          {tier.features.map((feature: string, index: number) => (
            <li key={index} className="flex items-start space-x-3">
              <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
              <span className="text-fg-default text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <button 
        onClick={() => {/* Will be handled by auth modal */}}
        className={`w-full py-4 rounded-lg font-bold transition-all duration-300 hover:scale-105 flex items-center justify-center space-x-2 ${colors.button} mt-auto`}
      >
        <span>Choose {tier.name}</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
};

function App() {
  const [glitchActive, setGlitchActive] = useState(false);
  const [authModal, setAuthModal] = useState<{ isOpen: boolean, mode: 'login' | 'signup' }>({
    isOpen: false,
    mode: 'login'
  });
  const [currentPage, setCurrentPage] = useState('landing');
  const { user, login, signup, logout, loading, error, clearError } = useAuthState();
  const { theme } = useThemeState();
  const [circleModalOpen, setCircleModalOpen] = useState(true);

  const [codeHorrors] = useState([
    {
      code: `if (user.age >= 18) {
  if (user.age < 65) {
    if (user.country == "US") {
      if (user.hasLicense == true) {
        if (user.hasInsurance == true) {
          return true;
        }
      }
    }
  }
}
return false; // 🤡`,
      language: "JavaScript",
      votes: 666,
      bounty: 420
    },
    {
      code: `// TODO: Fix this later
try {
  doSomething();
} catch (Exception e) {
  // It's fine 🔥
}`,
      language: "Java",
      votes: 1337,
      bounty: 150
    }
  ]);

  const premiumTiers = [
    {
      name: 'Chaos Creator',
      icon: Bug,
      color: 'blue',
      price: 4.99,
      description: 'Perfect for developers who love sharing cursed code',
      features: [
        '10 horror submissions per month',
        '5 bounty hunts per month',
        'Basic analytics dashboard',
        'Community forum access',
        'Standard support',
        'Basic code highlighting',
        'Email notifications',
        'Submission priority boost'
      ]
    },
    {
      name: 'Bug Slayer Pro',
      icon: Target,
      color: 'green',
      price: 9.99,
      description: 'For serious developers who submit AND hunt bounties',
      features: [
        'Unlimited horror submissions',
        'Unlimited bounty hunting',
        'Advanced filtering & search',
        'Detailed analytics & insights',
        'Priority queue placement',
        'Advanced code editor',
        'Real-time notifications',
        'Custom tags & categories',
        'Export data capabilities',
        'Submission boost (2x visibility)',
        'Bounty hunt priority access'
      ]
    },
    {
      name: 'Code Overlord',
      icon: Crown,
      color: 'purple',
      price: 19.99,
      description: 'Ultimate power for code masters who dominate both sides',
      features: [
        'Everything in Bug Slayer Pro',
        'AI-powered code analysis',
        'Priority support (24/7)',
        'Exclusive challenges & contests',
        'Advanced collaboration tools',
        'Custom branding options',
        'API access',
        'White-label solutions',
        'Dedicated account manager',
        'Early access to new features',
        'Maximum submission visibility (5x boost)',
        'VIP bounty hunt access',
        'Custom difficulty tiers',
        'Revenue sharing program'
      ]
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 200);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (user && currentPage === 'landing') {
      setCurrentPage('dashboard');
    }
  }, [user, currentPage]);

  const openAuthModal = (mode: 'login' | 'signup') => {
    setAuthModal({ isOpen: true, mode });
  };

  const closeAuthModal = () => {
    setAuthModal({ isOpen: false, mode: 'login' });
    clearError();
  };

  const switchAuthMode = (mode: 'login' | 'signup') => {
    setAuthModal(prev => ({ ...prev, mode }));
  };

  const handlePageChange = (page: string) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logout();
    setCurrentPage('landing');
  };

  const handleCodeSubmission = (submission: any) => {
    console.log('New submission:', submission);
    // Handle submission logic here
    setCurrentPage('submit-horror');
  };

  const handleViewSubmission = (id: string) => {
    console.log('View submission:', id);
    // Handle view submission logic here
  };

  const handleUpdateUser = (updatedUser: any) => {
    console.log('Update user:', updatedUser);
    // Handle user update logic here
  };

  // If user is logged in, show the app layout
  if (user) {
    return (
      <Layout 
        user={user} 
        currentPage={currentPage} 
        onPageChange={handlePageChange}
        onLogout={handleLogout}
      >
        {currentPage === 'dashboard' && (
          <Dashboard user={user} onPageChange={handlePageChange} />
        )}
        {currentPage === 'hunt' && (
          <HuntBounties user={user} onViewSubmission={handleViewSubmission} />
        )}
        {currentPage === 'submit' && (
          <CodeSubmissionForm 
            user={user} 
            onSubmit={handleCodeSubmission}
            onCancel={() => setCurrentPage('dashboard')}
          />
        )}
        {currentPage === 'submit-horror' && (
          <SubmitHorror user={user} onPageChange={handlePageChange} />
        )}
        {currentPage === 'challenges' && (
          <Challenges user={user} onPageChange={handlePageChange} />
        )}
        {currentPage === 'leaderboard' && (
          <Leaderboard user={user} onPageChange={handlePageChange} />
        )}
        {currentPage === 'community' && (
          <Community user={user} onPageChange={handlePageChange} />
        )}
        {currentPage === 'settings' && (
          <UserSettings user={user} onUpdateUser={handleUpdateUser} />
        )}
        {currentPage === 'premium' && (
          <PremiumTiers user={user} onPageChange={handlePageChange} />
        )}
        {/* Add other page components here */}
        {!['dashboard', 'hunt', 'submit', 'submit-horror', 'challenges', 'leaderboard', 'community', 'settings', 'premium'].includes(currentPage) && (
          <div className="p-6 text-center bg-canvas-default">
            <h1 className="text-4xl font-bold mb-4 text-fg-default">Coming Soon</h1>
            <p className="text-fg-muted text-lg">This feature is under development</p>
            <button 
              onClick={() => setCurrentPage('dashboard')}
              className="mt-6 bg-success text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        )}
        
        {/* Circle Image Modal */}
        <CircleImageModal isOpen={circleModalOpen} onClose={() => setCircleModalOpen(false)} />
      </Layout>
    );
  }

  // Landing page for non-authenticated users
  return (
    <div className="min-h-screen bg-canvas-default text-fg-default font-sans">
      {/* Header */}
      <header className="border-b border-default bg-canvas-overlay/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <Bug className="w-8 h-8 text-danger" />
                <div>
                  <h1 className="text-xl font-bold">
                    <GlitchText className={glitchActive ? 'animate-pulse' : ''}>
                      BrokenCode.Bounty
                    </GlitchText>
                  </h1>
                  <p className="text-xs text-fg-subtle">Where bad code makes good money</p>
                </div>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#horrors" className="text-fg-muted hover:text-accent transition-colors">Hunt Bounties</a>
              <a href="#premium" className="text-fg-muted hover:text-accent transition-colors">Premium</a>
              <a href="#leaderboard" className="text-fg-muted hover:text-accent transition-colors">Leaderboard</a>
            </nav>

            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <button 
                onClick={() => openAuthModal('login')}
                className="text-accent hover:opacity-80 transition-colors"
              >
                Login
              </button>
              <button 
                onClick={() => openAuthModal('signup')}
                className="bg-success text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors font-bold"
              >
                Join Chaos
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-32 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-github-light-success-subtle dark:from-github-success-subtle to-transparent"></div>
        <div className="container mx-auto relative z-10">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-6xl md:text-8xl font-bold mb-8 leading-tight text-fg-default">
              <GlitchText>
                Your code is
              </GlitchText>
              <br />
              <span className="text-danger">BROKEN</span>
              <br />
              <span className="text-success">and that's perfect</span>
            </h2>
            
            <p className="text-xl md:text-2xl text-fg-muted mb-16 leading-relaxed max-w-3xl mx-auto">
              Submit your worst code, and watch others turn your bugs into bounties.
            </p>

            <div className="flex flex-col md:flex-row gap-6 justify-center items-center max-w-2xl mx-auto">
              <button 
                onClick={() => openAuthModal('signup')}
                className="w-full md:w-auto bg-danger text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all hover:scale-105 flex items-center justify-center space-x-2"
              >
                <Bug className="w-5 h-5" />
                <span>Share Your Worst Code</span>
              </button>
              <button 
                onClick={() => openAuthModal('signup')}
                className="w-full md:w-auto bg-success text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all hover:scale-105 flex items-center justify-center space-x-2"
              >
                <DollarSign className="w-5 h-5" />
                <span>Hunt Bounties</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 border-t border-default">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <StatCard icon={Bug} label="Code Horrors" value="13,337" color="red" />
            <StatCard icon={DollarSign} label="Bounties Paid" value="$420K" color="green" />
            <StatCard icon={Users} label="Developers" value="66,666" color="blue" />
            <StatCard icon={Coffee} label="Coffee Consumed" value="∞" color="yellow" />
          </div>
        </div>
      </section>

      {/* Premium Tiers Section */}
      <section id="premium" className="py-24 px-6 bg-canvas-overlay">
        <div className="container mx-auto">
          <div className="text-center max-w-4xl mx-auto mb-20">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <Crown className="w-10 h-10 text-warning" />
              <h3 className="text-5xl font-bold text-fg-default">Premium Tiers</h3>
            </div>
            <p className="text-fg-muted text-xl leading-relaxed">
              Unlock the full power of chaos with our premium plans
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
            {premiumTiers.map((tier, index) => (
              <PremiumCard 
                key={tier.name} 
                tier={tier} 
                popular={index === 1} 
              />
            ))}
          </div>

          {/* Premium CTA */}
          <div className="text-center">
            <button 
              onClick={() => openAuthModal('signup')}
              className="bg-gradient-to-r from-success to-accent text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all hover:scale-105 flex items-center space-x-2 mx-auto"
            >
              <Crown className="w-6 h-6" />
              <span>Start Free Trial</span>
            </button>
            <p className="text-fg-muted text-sm mt-4">7-day free trial • No credit card required</p>
          </div>
        </div>
      </section>

      {/* Featured Code Horrors */}
      <section id="horrors" className="py-24 px-6">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold mb-4 flex items-center justify-center space-x-3 text-fg-default">
              <Skull className="w-8 h-8 text-danger" />
              <span>Today's Code Horrors</span>
              <Skull className="w-8 h-8 text-danger" />
            </h3>
            <p className="text-fg-muted text-lg">Fresh nightmares from the depths of production</p>
          </div>

          <div className="grid gap-8 max-w-4xl mx-auto">
            {codeHorrors.map((horror, index) => (
              <CodeBlock key={index} {...horror} />
            ))}
          </div>

          <div className="text-center mt-12">
            <button 
              onClick={() => openAuthModal('signup')}
              className="bg-danger text-white px-8 py-4 rounded-xl hover:opacity-90 transition-colors font-bold flex items-center space-x-2 mx-auto"
            >
              <Flame className="w-5 h-5" />
              <span>See More Horrors</span>
            </button>
          </div>
        </div>
      </section>

      {/* Leaderboard */}
      <section id="leaderboard" className="py-24 px-6 bg-canvas-overlay">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h3 className="text-4xl font-bold mb-4 flex items-center justify-center space-x-3 text-fg-default">
                <Trophy className="w-8 h-8 text-warning" />
                <span>Hall of Fame</span>
              </h3>
              <p className="text-fg-muted">Our top code necromancers</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Top Fixers */}
              <div className="bg-canvas-default p-8 rounded-xl border border-default">
                <h4 className="text-xl font-bold mb-6 text-success flex items-center space-x-2">
                  <Trophy className="w-5 h-5" />
                  <span>Top Bug Exterminators</span>
                </h4>
                <div className="space-y-4">
                  {[
                    { name: "CodeWizard420", fixes: 1337, earned: "$12,500" },
                    { name: "DebugNinja", fixes: 999, earned: "$8,200" },
                    { name: "RefactorKing", fixes: 666, earned: "$6,900" }
                  ].map((fixer, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-canvas-overlay rounded-lg border border-default">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}</span>
                        <div>
                          <div className="font-bold text-fg-default">{fixer.name}</div>
                          <div className="text-sm text-fg-muted">{fixer.fixes} fixes • {fixer.earned}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Horror Creators */}
              <div className="bg-canvas-default p-8 rounded-xl border border-default">
                <h4 className="text-xl font-bold mb-6 text-danger flex items-center space-x-2">
                  <Skull className="w-5 h-5" />
                  <span>Master Horror Creators</span>
                </h4>
                <div className="space-y-4">
                  {[
                    { name: "SpaghettiBoi", horrors: 2048, earned: "$0" },
                    { name: "CopyPasteMaster", horrors: 1024, earned: "$0" },
                    { name: "NullPointerPro", horrors: 512, earned: "$0" }
                  ].map((creator, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-canvas-overlay rounded-lg border border-default">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{index === 0 ? '💀' : index === 1 ? '👹' : '🐛'}</span>
                        <div>
                          <div className="font-bold text-fg-default">{creator.name}</div>
                          <div className="text-sm text-fg-muted">{creator.horrors} horrors shared</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-24 px-6 text-center">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-5xl font-bold mb-8 text-fg-default">
              Ready to Turn Your
              <br />
              <span className="text-danger">Code Sins</span> into
              <br />
              <span className="text-success">Someone's Payday?</span>
            </h3>
            
            <p className="text-xl text-fg-muted mb-12 max-w-2xl mx-auto">
              Join thousands of developers who've discovered that sharing their worst code
              creates opportunities for others to earn bounties
            </p>

            <div className="flex flex-col md:flex-row gap-8 justify-center max-w-2xl mx-auto">
              <div className="bg-canvas-default p-8 rounded-xl border border-default hover:border-danger transition-colors">
                <Bug className="w-12 h-12 text-danger mx-auto mb-4" />
                <h4 className="text-xl font-bold mb-2 text-fg-default">Share Horror</h4>
                <p className="text-fg-muted mb-6">Got code that makes you cry? Share it and let others earn fixing it!</p>
                <button 
                  onClick={() => openAuthModal('signup')}
                  className="bg-danger text-white px-6 py-3 rounded-lg hover:opacity-90 transition-colors w-full"
                >
                  Start Sharing
                </button>
              </div>

              <div className="bg-canvas-default p-8 rounded-xl border border-default hover:border-success transition-colors">
                <DollarSign className="w-12 h-12 text-success mx-auto mb-4" />
                <h4 className="text-xl font-bold mb-2 text-fg-default">Hunt Bounties</h4>
                <p className="text-fg-muted mb-6">Save the world, one cursed function at a time, and get paid!</p>
                <button 
                  onClick={() => openAuthModal('signup')}
                  className="bg-success text-white px-6 py-3 rounded-lg hover:opacity-90 transition-colors w-full"
                >
                  Start Earning
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-default py-16 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Bug className="w-6 h-6 text-danger" />
                <span className="font-bold text-lg text-fg-default">BrokenCode.Bounty</span>
              </div>
              <p className="text-fg-muted text-sm">
                Where chaos meets cash, and bugs become features.
              </p>
            </div>

            <div>
              <h5 className="font-bold mb-4 text-fg-default">Platform</h5>
              <ul className="space-y-2 text-sm text-fg-muted">
                <li><a href="#horrors" className="hover:text-accent">Hunt Bounties</a></li>
                <li><a href="#" className="hover:text-accent">Submit Horror</a></li>
                <li><a href="#" className="hover:text-accent">Challenges</a></li>
                <li><a href="#leaderboard" className="hover:text-accent">Leaderboard</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold mb-4 text-fg-default">Community</h5>
              <ul className="space-y-2 text-sm text-fg-muted">
                <li><a href="#" className="hover:text-accent">Discord</a></li>
                <li><a href="#" className="hover:text-accent">Reddit</a></li>
                <li><a href="#" className="hover:text-accent">Twitter</a></li>
                <li><a href="#" className="hover:text-accent">GitHub</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold mb-4 text-fg-default">Support</h5>
              <ul className="space-y-2 text-sm text-fg-muted">
                <li><a href="#" className="hover:text-accent">Documentation</a></li>
                <li><a href="#" className="hover:text-accent">API</a></li>
                <li><a href="#" className="hover:text-accent">Help Center</a></li>
                <li><a href="#" className="hover:text-accent">Contact</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-default mt-12 pt-8 text-center">
            <p className="text-fg-muted text-sm">
              © 2025 BrokenCode.Bounty - 404 Not Found. All rights reserved. 
              <span className="text-success ml-2">console.log("May your code be cursed and your bounties be blessed");</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={authModal.isOpen}
        onClose={closeAuthModal}
        mode={authModal.mode}
        onSwitchMode={switchAuthMode}
        onLogin={login}
        onSignup={signup}
        loading={loading}
        error={error}
        onClearError={clearError}
      />
      
      {/* Circle Image Modal */}
      <CircleImageModal isOpen={circleModalOpen} onClose={() => setCircleModalOpen(false)} />
    </div>
  );
}

export default App;