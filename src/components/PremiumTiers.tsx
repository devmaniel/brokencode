import React, { useState } from 'react';
import {
  Crown,
  Zap,
  Target,
  Skull,
  Check,
  X,
  Star,
  TrendingUp,
  Shield,
  Sparkles,
  Rocket,
  Brain,
  Users,
  BarChart3,
  Filter,
  Headphones,
  Trophy,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Code,
  DollarSign,
  Upload,
  Eye,
  MessageSquare,
  Award,
  Flame
} from 'lucide-react';
import { User } from '../types';

interface PremiumTiersProps {
  user: User;
  onPageChange: (page: string) => void;
}

const PremiumTiers: React.FC<PremiumTiersProps> = ({ user, onPageChange }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const tiers = [
    {
      id: 'chaos-creator',
      name: 'Chaos Creator',
      icon: Code,
      color: 'blue',
      price: { monthly: 4.99, yearly: 49.99 },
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
      ],
      limitations: [
        'Limited submissions and hunts',
        'No priority support',
        'Basic analytics only'
      ],
      popular: false
    },
    {
      id: 'bug-slayer',
      name: 'Bug Slayer Pro',
      icon: Target,
      color: 'green',
      price: { monthly: 9.99, yearly: 99.99 },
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
      ],
      limitations: [
        'No AI analysis',
        'Standard support response time'
      ],
      popular: true
    },
    {
      id: 'code-overlord',
      name: 'Code Overlord',
      icon: Crown,
      color: 'purple',
      price: { monthly: 19.99, yearly: 199.99 },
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
      ],
      limitations: [],
      popular: false
    }
  ];

  const faqs = [
    {
      question: 'Can I change my plan anytime?',
      answer: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we\'ll prorate any billing differences.'
    },
    {
      question: 'What happens to my submissions if I downgrade?',
      answer: 'Your existing submissions remain active, but you\'ll be limited by your new plan\'s submission limits for future posts.'
    },
    {
      question: 'Do I earn more from bounty hunting with premium?',
      answer: 'Premium members get priority access to new bounties and higher visibility for their solutions, increasing earning potential.'
    },
    {
      question: 'Is there a free trial?',
      answer: 'We offer a 7-day free trial for all premium plans. No credit card required to start!'
    },
    {
      question: 'Do you offer refunds?',
      answer: 'Yes, we offer a 30-day money-back guarantee for all premium plans. No questions asked.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, PayPal, and cryptocurrency payments for your convenience.'
    }
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return {
          border: 'border-blue-400/30',
          bg: 'bg-blue-400/5',
          text: 'text-blue-400',
          button: 'bg-blue-500 hover:bg-blue-400 text-white',
          icon: 'text-blue-400'
        };
      case 'green':
        return {
          border: 'border-green-400/30',
          bg: 'bg-green-400/5',
          text: 'text-green-400',
          button: 'bg-green-400 hover:bg-green-300 text-black',
          icon: 'text-green-400'
        };
      case 'purple':
        return {
          border: 'border-purple-400/30',
          bg: 'bg-purple-400/5',
          text: 'text-purple-400',
          button: 'bg-purple-500 hover:bg-purple-400 text-white',
          icon: 'text-purple-400'
        };
      default:
        return {
          border: 'border-gray-400/30',
          bg: 'bg-gray-400/5',
          text: 'text-gray-400',
          button: 'bg-gray-500 hover:bg-gray-400 text-white',
          icon: 'text-gray-400'
        };
    }
  };

  const PricingCard = ({ tier }: { tier: typeof tiers[0] }) => {
    const colors = getColorClasses(tier.color);
    const price = tier.price[billingCycle];
    const savings = billingCycle === 'yearly' ? Math.round(((tier.price.monthly * 12 - tier.price.yearly) / (tier.price.monthly * 12)) * 100) : 0;

    return (
      <div className={`relative bg-gray-900 border rounded-2xl p-8 hover:scale-105 transition-all duration-300 flex flex-col h-full ${
        tier.popular 
          ? 'border-green-400 shadow-lg shadow-green-400/20' 
          : colors.border
      }`}>
        {tier.popular && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <div className="bg-green-400 text-black px-6 py-2 rounded-full text-sm font-bold flex items-center space-x-1">
              <Star className="w-4 h-4" />
              <span>Most Popular</span>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${colors.bg}`}>
            <tier.icon className={`w-8 h-8 ${colors.icon}`} />
          </div>
          <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
          <p className="text-gray-400 text-sm mb-6">{tier.description}</p>
          
          <div className="mb-6">
            <div className="flex items-baseline justify-center space-x-1">
              <span className="text-4xl font-bold">${price}</span>
              <span className="text-gray-400">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
            </div>
            {billingCycle === 'yearly' && savings > 0 && (
              <div className="text-green-400 text-sm mt-2">
                Save {savings}% with yearly billing
              </div>
            )}
          </div>
        </div>

        {/* Features Section - This will grow to fill available space */}
        <div className="flex-1 space-y-4 mb-8">
          <h4 className="font-bold text-lg">What's included:</h4>
          <ul className="space-y-3">
            {tier.features.map((feature, index) => (
              <li key={index} className="flex items-start space-x-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <span className="text-gray-300 text-sm">{feature}</span>
              </li>
            ))}
          </ul>
          
          {tier.limitations.length > 0 && (
            <div className="pt-4 border-t border-gray-700">
              <h5 className="font-medium text-gray-400 mb-2">Limitations:</h5>
              <ul className="space-y-2">
                {tier.limitations.map((limitation, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <X className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-400 text-sm">{limitation}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Button Section - Always at bottom */}
        <div className="mt-auto">
          <button className={`w-full py-4 rounded-lg font-bold transition-all duration-300 hover:scale-105 flex items-center justify-center space-x-2 ${colors.button}`}>
            <span>Choose {tier.name}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-12">
      {/* Header */}
      <div className="text-center max-w-4xl mx-auto">
        <div className="flex items-center justify-center space-x-3 mb-6">
          <Crown className="w-12 h-12 text-yellow-400" />
          <h1 className="text-5xl font-bold">Premium Tiers</h1>
        </div>
        <p className="text-gray-400 text-xl leading-relaxed">
          Unlock the full power of chaos with our premium plans. 
          <br />
          Perfect for both code sharers and bounty hunters.
        </p>
      </div>

      {/* Billing Toggle */}
      <div className="flex justify-center">
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-1 flex">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-3 rounded-md font-medium transition-colors ${
              billingCycle === 'monthly'
                ? 'bg-green-400 text-black'
                : 'text-gray-400 hover:text-green-400'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-3 rounded-md font-medium transition-colors relative ${
              billingCycle === 'yearly'
                ? 'bg-green-400 text-black'
                : 'text-gray-400 hover:text-green-400'
            }`}
          >
            Yearly
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {tiers.map((tier) => (
          <PricingCard key={tier.id} tier={tier} />
        ))}
      </div>

      {/* Feature Comparison */}
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">Feature Comparison</h2>
        <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="text-left p-6 font-bold">Features</th>
                  <th className="text-center p-6 font-bold text-blue-400">Chaos Creator</th>
                  <th className="text-center p-6 font-bold text-green-400">Bug Slayer Pro</th>
                  <th className="text-center p-6 font-bold text-purple-400">Code Overlord</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {[
                  { feature: 'Horror Submissions', creator: '10/month', slayer: 'Unlimited', overlord: 'Unlimited' },
                  { feature: 'Bounty Hunting', creator: '5/month', slayer: 'Unlimited', overlord: 'Unlimited' },
                  { feature: 'Advanced Filtering', creator: false, slayer: true, overlord: true },
                  { feature: 'Analytics Dashboard', creator: 'Basic', slayer: 'Advanced', overlord: 'Advanced' },
                  { feature: 'AI Code Analysis', creator: false, slayer: false, overlord: true },
                  { feature: 'Priority Support', creator: false, slayer: false, overlord: true },
                  { feature: 'Exclusive Challenges', creator: false, slayer: false, overlord: true },
                  { feature: 'API Access', creator: false, slayer: false, overlord: true },
                  { feature: 'Submission Visibility Boost', creator: '1x', slayer: '2x', overlord: '5x' },
                  { feature: 'Bounty Hunt Priority', creator: false, slayer: true, overlord: true }
                ].map((row, index) => (
                  <tr key={index} className="hover:bg-gray-800/50">
                    <td className="p-6 font-medium">{row.feature}</td>
                    <td className="p-6 text-center">
                      {typeof row.creator === 'boolean' ? (
                        row.creator ? <Check className="w-5 h-5 text-green-400 mx-auto" /> : <X className="w-5 h-5 text-red-400 mx-auto" />
                      ) : (
                        <span className="text-blue-400">{row.creator}</span>
                      )}
                    </td>
                    <td className="p-6 text-center">
                      {typeof row.slayer === 'boolean' ? (
                        row.slayer ? <Check className="w-5 h-5 text-green-400 mx-auto" /> : <X className="w-5 h-5 text-red-400 mx-auto" />
                      ) : (
                        <span className="text-green-400">{row.slayer}</span>
                      )}
                    </td>
                    <td className="p-6 text-center">
                      {typeof row.overlord === 'boolean' ? (
                        row.overlord ? <Check className="w-5 h-5 text-green-400 mx-auto" /> : <X className="w-5 h-5 text-red-400 mx-auto" />
                      ) : (
                        <span className="text-purple-400">{row.overlord}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Why Go Premium?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Upload,
              title: 'Share More Horrors',
              description: 'Unlimited submissions with priority visibility to attract more bounty hunters.',
              color: 'text-red-400'
            },
            {
              icon: DollarSign,
              title: 'Earn More Bounties',
              description: 'Priority access to new bounties and higher visibility for your solutions.',
              color: 'text-green-400'
            },
            {
              icon: Brain,
              title: 'AI-Powered Insights',
              description: 'Let our AI analyze your code patterns and suggest improvements for maximum chaos.',
              color: 'text-purple-400'
            },
            {
              icon: Shield,
              title: 'Priority Support',
              description: 'Get help when you need it most with our dedicated support team.',
              color: 'text-blue-400'
            },
            {
              icon: Trophy,
              title: 'Exclusive Challenges',
              description: 'Access special contests and challenges with bigger prizes and recognition.',
              color: 'text-yellow-400'
            },
            {
              icon: BarChart3,
              title: 'Advanced Analytics',
              description: 'Deep insights into your performance, trends, and optimization opportunities.',
              color: 'text-cyan-400'
            }
          ].map((benefit, index) => (
            <div key={index} className="bg-gray-900 border border-gray-700 rounded-xl p-6 hover:border-green-400/50 transition-colors">
              <div className={`w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center mb-4`}>
                <benefit.icon className={`w-6 h-6 ${benefit.color}`} />
              </div>
              <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
              <p className="text-gray-400">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-gray-900 border border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-800 transition-colors"
              >
                <h3 className="text-lg font-bold">{faq.question}</h3>
                {expandedFaq === index ? (
                  <ChevronUp className="w-5 h-5 text-green-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>
              {expandedFaq === index && (
                <div className="px-6 pb-6">
                  <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center bg-gradient-to-r from-green-400/10 to-purple-400/10 border border-green-400/20 rounded-2xl p-12 max-w-4xl mx-auto">
        <div className="flex items-center justify-center space-x-3 mb-6">
          <Sparkles className="w-8 h-8 text-green-400" />
          <h2 className="text-3xl font-bold">Ready to Unleash Chaos?</h2>
        </div>
        <p className="text-gray-400 text-lg mb-8">
          Join thousands of developers who've upgraded their coding game with our premium features.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="bg-green-400 text-black px-8 py-4 rounded-lg font-bold hover:bg-green-300 transition-colors flex items-center space-x-2">
            <Crown className="w-5 h-5" />
            <span>Start Free Trial</span>
          </button>
          <button 
            onClick={() => onPageChange('dashboard')}
            className="border border-gray-600 text-gray-300 px-8 py-4 rounded-lg font-bold hover:border-green-400 hover:text-green-400 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default PremiumTiers;