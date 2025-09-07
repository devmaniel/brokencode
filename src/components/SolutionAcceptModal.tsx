import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle,
  CreditCard,
  DollarSign,
  User,
  Calendar,
  Trophy,
  AlertTriangle,
  ArrowRight,
  Lock,
  Star,
  Send,
  Sparkles,
  Bitcoin,
  Coins,
  Copy,
  QrCode,
  RefreshCw,
  TrendingUp,
  Shield,
  Clock,
  Loader2
} from 'lucide-react';
import { User as UserType, Solution, CodeSubmission } from '../types';
import { acceptSolution } from '../services/codeSubmissionService';

interface SolutionAcceptModalProps {
  isOpen: boolean;
  onClose: () => void;
  solution: Solution;
  submission: CodeSubmission;
  user: UserType;
  remainingBounty: number;
  onAcceptSolution: (solutionId: string, comment: string, bountyAmount: number) => void;
}

// Mock cryptocurrency data with real-time-like prices
const cryptoData = {
  bitcoin: {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: '₿',
    price: 43250.75,
    change24h: 2.34,
    network: 'Bitcoin',
    confirmations: '1-3 blocks (~10-30 min)',
    fees: 'Low: $2.50 | Standard: $5.20 | Fast: $8.90'
  },
  ethereum: {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: 'Ξ',
    price: 2650.40,
    change24h: -1.23,
    network: 'Ethereum',
    confirmations: '12 blocks (~3 min)',
    fees: 'Low: $3.20 | Standard: $7.80 | Fast: $15.60'
  },
  litecoin: {
    symbol: 'LTC',
    name: 'Litecoin',
    icon: 'Ł',
    price: 73.85,
    change24h: 0.87,
    network: 'Litecoin',
    confirmations: '6 blocks (~15 min)',
    fees: 'Low: $0.05 | Standard: $0.12 | Fast: $0.25'
  },
  dogecoin: {
    symbol: 'DOGE',
    name: 'Dogecoin',
    icon: 'Ð',
    price: 0.0842,
    change24h: 5.67,
    network: 'Dogecoin',
    confirmations: '6 blocks (~6 min)',
    fees: 'Low: $0.01 | Standard: $0.02 | Fast: $0.05'
  },
  usdc: {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: '$',
    price: 1.00,
    change24h: 0.01,
    network: 'Ethereum',
    confirmations: '12 blocks (~3 min)',
    fees: 'Low: $3.20 | Standard: $7.80 | Fast: $15.60'
  },
  usdt: {
    symbol: 'USDT',
    name: 'Tether',
    icon: '₮',
    price: 1.00,
    change24h: -0.02,
    network: 'Ethereum',
    confirmations: '12 blocks (~3 min)',
    fees: 'Low: $3.20 | Standard: $7.80 | Fast: $15.60'
  }
};

const SolutionAcceptModal: React.FC<SolutionAcceptModalProps> = ({
  isOpen,
  onClose,
  solution,
  submission,
  user,
  remainingBounty,
  onAcceptSolution
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'crypto'>('card');
  const [selectedCrypto, setSelectedCrypto] = useState('bitcoin');
  const [cryptoPrices, setCryptoPrices] = useState(cryptoData);
  const [showQRCode, setShowQRCode] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    comment: '',
    bountyAmount: Math.min(remainingBounty, submission.bounty * 0.5),
    paymentMethod: 'card-4242',
    cvv: '123',
    expiryDate: '12/25',
    cardholderName: 'John Doe',
    cryptoAddress: '',
    cryptoAmount: 0,
    networkFee: 'standard'
  });

  // Mock wallet addresses for testing
  const mockWalletAddresses = {
    bitcoin: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    ethereum: '0x742d35Cc6634C0532925a3b8D4C2C4e4C4C4C4C4',
    litecoin: 'ltc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
    dogecoin: 'DH5yaieqoZN36fDVciNyRueRGvGLR3mr7L',
    usdc: '0x742d35Cc6634C0532925a3b8D4C2C4e4C4C4C4C4',
    usdt: '0x742d35Cc6634C0532925a3b8D4C2C4e4C4C4C4C4'
  };

  useEffect(() => {
    if (isOpen && !wasOpen) {
      document.body.style.overflow = 'hidden';
      setCurrentStep(1);
      setIsProcessing(false);
      setShowSuccessModal(false);
      setPaymentMethod('card');
      setSelectedCrypto('bitcoin');
      setShowQRCode(false);
      setFormData({
        title: '',
        comment: '',
        bountyAmount: Math.min(remainingBounty, submission.bounty * 0.5),
        paymentMethod: 'card-4242',
        cvv: '123',
        expiryDate: '12/25',
        cardholderName: 'John Doe',
        cryptoAddress: mockWalletAddresses[selectedCrypto],
        cryptoAmount: 0,
        networkFee: 'standard'
      });
      setWasOpen(true);
    } else if (!isOpen && wasOpen) {
      document.body.style.overflow = 'unset';
      setWasOpen(false);
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isProcessing) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      if (!isOpen) {
        document.body.style.overflow = 'unset';
      }
    };
  }, [isOpen, wasOpen, isProcessing, onClose, remainingBounty, submission.bounty, selectedCrypto]);

  // Update crypto amount when bounty amount or selected crypto changes
  useEffect(() => {
    if (paymentMethod === 'crypto') {
      const cryptoPrice = cryptoPrices[selectedCrypto].price;
      const cryptoAmount = formData.bountyAmount / cryptoPrice;
      setFormData(prev => ({ 
        ...prev, 
        cryptoAmount,
        cryptoAddress: mockWalletAddresses[selectedCrypto]
      }));
    }
  }, [formData.bountyAmount, selectedCrypto, paymentMethod, cryptoPrices]);

  // Simulate real-time price updates
  useEffect(() => {
    if (!isOpen) return;
    
    const interval = setInterval(() => {
      setCryptoPrices(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
          updated[key] = {
            ...updated[key],
            price: updated[key].price * (1 + variation),
            change24h: updated[key].change24h + (Math.random() - 0.5) * 0.5
          };
        });
        return updated;
      });
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen && !showSuccessModal) return null;

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return formData.title.trim() !== '' && 
               formData.comment.trim() !== '' && 
               formData.title.length >= 5 && 
               formData.comment.length >= 20 &&
               formData.bountyAmount > 0 &&
               formData.bountyAmount <= remainingBounty;
      case 2:
        if (paymentMethod === 'card') {
          return formData.paymentMethod !== '' && 
                 formData.cvv !== '' && 
                 formData.cardholderName !== '' &&
                 formData.cvv.length === 3;
        } else {
          return selectedCrypto !== '' && formData.cryptoAddress !== '';
        }
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1 && !isProcessing) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleAccept = async () => {
    if (!validateStep(2) || isProcessing) return;

    setIsProcessing(true);
    
    try {
      // Call the API to accept the solution
      await acceptSolution(
        solution.id,
        formData.comment,
        formData.bountyAmount,
        submission.id,
        solution.author.id,
        user.id
      );
      
      // Call the parent callback to update UI
      onAcceptSolution(solution.id, formData.comment, formData.bountyAmount);
      
      // Close the modal
      onClose();
      
      // Show success modal
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error accepting solution:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isProcessing) {
      onClose();
    }
  };

  const handleCloseModal = () => {
    if (!isProcessing) {
      onClose();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could show a toast notification here
  };

  const formatCryptoAmount = (amount: number, symbol: string) => {
    if (symbol === 'DOGE') return amount.toFixed(0);
    if (symbol === 'USDC' || symbol === 'USDT') return amount.toFixed(2);
    if (symbol === 'BTC') return amount.toFixed(8);
    if (symbol === 'ETH') return amount.toFixed(6);
    return amount.toFixed(4);
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {[1, 2].map((step) => (
        <div key={step} className="flex items-center">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${
            step === currentStep ? 'bg-success text-white' :
            step < currentStep ? 'bg-success/20 text-success border border-success' :
            'bg-canvas-subtle text-fg-muted border border-default'
          }`}>
            {step < currentStep ? <CheckCircle className="w-5 h-5" /> : step}
          </div>
          {step < 2 && (
            <div className={`w-12 h-1 mx-2 transition-colors ${
              step < currentStep ? 'bg-success' : 'bg-border-default'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  const CryptoOption = ({ cryptoKey, crypto }: { cryptoKey: string, crypto: any }) => (
    <div 
      className={`p-4 border rounded-lg cursor-pointer transition-all ${
        selectedCrypto === cryptoKey 
          ? 'border-success bg-success/10' 
          : 'border-border-default hover:border-accent/50'
      }`}
      onClick={() => setSelectedCrypto(cryptoKey)}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-canvas-subtle rounded-full flex items-center justify-center font-bold">
            {crypto.icon}
          </div>
          <div>
            <h4 className="font-bold text-fg-default">{crypto.name}</h4>
            <p className="text-sm text-fg-muted">{crypto.symbol}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="font-bold text-fg-default">${crypto.price.toLocaleString()}</div>
          <div className={`text-sm ${crypto.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
            {crypto.change24h >= 0 ? '+' : ''}{crypto.change24h.toFixed(2)}%
          </div>
        </div>
      </div>
      <div className="text-xs text-fg-muted">
        Network: {crypto.network} • {crypto.confirmations}
      </div>
    </div>
  );

  return (
    <>
      {/* Main Accept Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleBackdropClick}
        >
          <div className="bg-canvas-default border border-default rounded-2xl w-full max-w-4xl max-h-[95vh] overflow-y-auto relative">
            {/* Loading Overlay */}
            {isProcessing && (
              <div className="absolute inset-0 bg-canvas-default/90 backdrop-blur-sm z-10 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-success animate-spin mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-fg-default mb-2">
                    {paymentMethod === 'crypto' ? 'Processing Crypto Payment...' : 'Processing Payment...'}
                  </h3>
                  <p className="text-fg-muted">
                    {paymentMethod === 'crypto' 
                      ? 'Confirming blockchain transaction' 
                      : 'Please wait while we process the bounty reward'
                    }
                  </p>
                </div>
              </div>
            )}

            {/* Close button */}
            <button 
              onClick={handleCloseModal}
              disabled={isProcessing}
              className="absolute top-4 right-4 text-fg-muted hover:text-danger hover:bg-canvas-subtle rounded-full p-2 transition-all duration-200 z-20 group disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Close modal"
            >
              <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
            </button>

            <div className="p-6 sm:p-8">
              {/* Header */}
              <div className="text-center mb-6 sm:mb-8">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <Trophy className="w-8 h-8 text-success" />
                  <h2 className="text-2xl sm:text-3xl font-bold text-fg-default break-words">Accept & Reward Solution</h2>
                </div>
                <p className="text-fg-muted text-base sm:text-lg break-words">
                  Award a bounty to {solution.author.username}
                </p>
              </div>

              {/* Solution Info */}
              <div className="bg-canvas-overlay border border-default rounded-lg p-4 sm:p-6 mb-6 sm:mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
                  <div className="flex items-center space-x-4">
                    <img
                      src={solution.author.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
                      alt={solution.author.username}
                      className="w-12 h-12 rounded-full border border-default"
                    />
                    <div>
                      <h3 className="font-bold text-fg-default">{solution.author.username}</h3>
                      <p className="text-sm text-fg-muted">{solution.author.rank} • Level {solution.author.level}</p>
                    </div>
                  </div>
                  <div className="ml-auto text-right">
                    <div className="text-sm text-fg-muted">Available to Award</div>
                    <div className="flex items-center space-x-1 text-success font-bold text-xl">
                      <DollarSign className="w-5 h-5" />
                      <span>{remainingBounty}</span>
                    </div>
                  </div>
                </div>
                <p className="text-fg-default text-sm break-words">{solution.description}</p>
              </div>

              <StepIndicator />

              {/* Step 1: Comments and Bounty Amount */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold mb-2 text-fg-default">Set Reward & Comments</h3>
                    <p className="text-fg-muted">Decide how much to reward and share your feedback</p>
                  </div>

                  <div className="space-y-6">
                    {/* Bounty Amount */}
                    <div>
                      <label className="block text-sm font-medium text-fg-default mb-2">
                        <DollarSign className="w-4 h-4 inline mr-2" />
                        Bounty Amount *
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-fg-muted" />
                        <input
                          type="number"
                          value={formData.bountyAmount}
                          onChange={(e) => handleInputChange('bountyAmount', Math.min(remainingBounty, Math.max(1, parseInt(e.target.value) || 1)))}
                          min={1}
                          max={remainingBounty}
                          className="w-full bg-canvas-inset border border-default rounded-lg pl-10 pr-4 py-3 text-fg-default focus:border-accent focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs mt-1">
                        <span className="text-fg-muted">Available: ${remainingBounty}</span>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleInputChange('bountyAmount', Math.min(remainingBounty, Math.round(submission.bounty * 0.25)))}
                            className="px-2 py-1 bg-canvas-subtle text-fg-muted rounded text-xs hover:bg-canvas-overlay transition-colors"
                          >
                            25%
                          </button>
                          <button
                            onClick={() => handleInputChange('bountyAmount', Math.min(remainingBounty, Math.round(submission.bounty * 0.5)))}
                            className="px-2 py-1 bg-canvas-subtle text-fg-muted rounded text-xs hover:bg-canvas-overlay transition-colors"
                          >
                            50%
                          </button>
                          <button
                            onClick={() => handleInputChange('bountyAmount', remainingBounty)}
                            className="px-2 py-1 bg-canvas-subtle text-fg-muted rounded text-xs hover:bg-canvas-overlay transition-colors"
                          >
                            All
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-fg-default mb-2">
                        Comment Title *
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        placeholder="e.g., Excellent solution with great explanation"
                        className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors"
                        maxLength={100}
                      />
                      <div className={`text-xs mt-1 ${
                        formData.title.length >= 5 ? 'text-success' : 'text-warning'
                      }`}>
                        {formData.title.length}/100 characters (minimum 5)
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-fg-default mb-2">
                        Detailed Comment *
                      </label>
                      <textarea
                        value={formData.comment}
                        onChange={(e) => handleInputChange('comment', e.target.value)}
                        placeholder="Explain why you're accepting this solution, what you liked about it, and any additional feedback..."
                        rows={6}
                        className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors resize-none"
                        maxLength={500}
                      />
                      <div className={`text-xs mt-1 ${
                        formData.comment.length >= 20 ? 'text-success' : 'text-warning'
                      }`}>
                        {formData.comment.length}/500 characters (minimum 20)
                      </div>
                    </div>
                  </div>

                  {/* Step 1 Tips */}
                  <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <Star className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-accent mb-1">Multiple Rewards</h4>
                        <ul className="text-sm text-fg-default space-y-1">
                          <li>• You can accept and reward multiple solutions</li>
                          <li>• Each solution can receive a different bounty amount</li>
                          <li>• Remaining bounty: ${remainingBounty} available</li>
                          <li>• The horror stays open until you manually close it</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Payment Method Selection */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold mb-2 text-fg-default">Choose Payment Method</h3>
                    <p className="text-fg-muted">Select how you want to send the bounty reward</p>
                  </div>

                  {/* Payment Method Toggle */}
                  <div className="flex items-center justify-center mb-8">
                    <div className="bg-canvas-overlay border border-default rounded-lg p-1 flex">
                      <button
                        onClick={() => setPaymentMethod('card')}
                        className={`flex items-center space-x-2 px-6 py-3 rounded-md font-medium transition-colors ${
                          paymentMethod === 'card'
                            ? 'bg-success text-white'
                            : 'text-fg-muted hover:text-fg-default'
                        }`}
                      >
                        <CreditCard className="w-5 h-5" />
                        <span>Credit Card</span>
                      </button>
                      <button
                        onClick={() => setPaymentMethod('crypto')}
                        className={`flex items-center space-x-2 px-6 py-3 rounded-md font-medium transition-colors ${
                          paymentMethod === 'crypto'
                            ? 'bg-success text-white'
                            : 'text-fg-muted hover:text-fg-default'
                        }`}
                      >
                        <Bitcoin className="w-5 h-5" />
                        <span>Cryptocurrency</span>
                      </button>
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div className="bg-success/10 border border-success/30 rounded-lg p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold text-success">Payment Summary</h4>
                      <div className="flex items-center space-x-1 text-success font-bold text-2xl">
                        <DollarSign className="w-6 h-6" />
                        <span>{formData.bountyAmount}.00</span>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-fg-muted">Bounty Amount:</span>
                        <span className="text-fg-default">${formData.bountyAmount}.00</span>
                      </div>
                      {paymentMethod === 'crypto' && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-fg-muted">Crypto Amount:</span>
                            <span className="text-fg-default">
                              {formatCryptoAmount(formData.cryptoAmount, cryptoPrices[selectedCrypto].symbol)} {cryptoPrices[selectedCrypto].symbol}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-fg-muted">Exchange Rate:</span>
                            <span className="text-fg-default">
                              1 {cryptoPrices[selectedCrypto].symbol} = ${cryptoPrices[selectedCrypto].price.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-fg-muted">Network Fee:</span>
                            <span className="text-fg-default">
                              {cryptoPrices[selectedCrypto].fees.split(' | ')[1].replace('Standard: ', '')}
                            </span>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between">
                        <span className="text-fg-muted">Platform Fee:</span>
                        <span className="text-fg-default">$0.00</span>
                      </div>
                      <div className="border-t border-success/30 pt-2 mt-2">
                        <div className="flex justify-between font-bold">
                          <span className="text-fg-default">Total:</span>
                          <span className="text-success">${formData.bountyAmount}.00</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Credit Card Payment */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <h4 className="font-medium text-fg-default">Credit Card Payment</h4>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 bg-canvas-inset border border-default rounded-lg">
                          <div className="flex items-center space-x-3">
                            <input
                              type="radio"
                              id="card-4242"
                              name="paymentMethod"
                              value="card-4242"
                              checked={formData.paymentMethod === 'card-4242'}
                              onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                              className="mt-1 rounded border-default bg-canvas-inset text-success focus:ring-success"
                            />
                            <CreditCard className="w-5 h-5 text-accent" />
                            <div>
                              <h5 className="font-medium text-fg-default">•••• •••• •••• 4242</h5>
                              <p className="text-sm text-fg-muted">Expires 12/25</p>
                            </div>
                          </div>
                          <span className="px-2 py-1 bg-success/20 text-success text-xs rounded">Primary</span>
                        </div>
                      </div>

                      {/* Security Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-fg-default mb-2">CVV *</label>
                          <input
                            type="text"
                            value={formData.cvv}
                            onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))}
                            placeholder="123"
                            maxLength={3}
                            className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-fg-default mb-2">Cardholder Name *</label>
                          <input
                            type="text"
                            value={formData.cardholderName}
                            onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default placeholder-fg-muted focus:border-accent focus:outline-none transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Cryptocurrency Payment */}
                  {paymentMethod === 'crypto' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-fg-default">Select Cryptocurrency</h4>
                        <button 
                          onClick={() => setCryptoPrices(cryptoData)}
                          className="flex items-center space-x-1 text-accent hover:text-accent/80 transition-colors text-sm"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Refresh Prices</span>
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(cryptoPrices).map(([key, crypto]) => (
                          <CryptoOption key={key} cryptoKey={key} crypto={crypto} />
                        ))}
                      </div>

                      {/* Selected Crypto Details */}
                      <div className="bg-canvas-overlay border border-default rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h5 className="font-bold text-fg-default">Payment Details</h5>
                          <div className="flex items-center space-x-2">
                            <TrendingUp className="w-4 h-4 text-success" />
                            <span className="text-sm text-success">Live Prices</span>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-fg-muted mb-1">You'll Send</label>
                              <div className="text-lg font-bold text-fg-default">
                                {formatCryptoAmount(formData.cryptoAmount, cryptoPrices[selectedCrypto].symbol)} {cryptoPrices[selectedCrypto].symbol}
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm text-fg-muted mb-1">Recipient Gets</label>
                              <div className="text-lg font-bold text-success">${formData.bountyAmount}.00</div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm text-fg-muted mb-2">Recipient Address</label>
                            <div className="flex items-center space-x-2">
                              <input
                                type="text"
                                value={formData.cryptoAddress}
                                readOnly
                                className="flex-1 bg-canvas-inset border border-default rounded-lg px-4 py-3 text-fg-default font-mono text-sm overflow-x-auto"
                              />
                              <button
                                onClick={() => copyToClipboard(formData.cryptoAddress)}
                                className="p-3 bg-accent text-white rounded-lg hover:opacity-90 transition-opacity"
                                title="Copy address"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setShowQRCode(!showQRCode)}
                                className="p-3 bg-canvas-subtle border border-default text-fg-default rounded-lg hover:border-accent transition-colors"
                                title="Show QR code"
                              >
                                <QrCode className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {showQRCode && (
                            <div className="bg-white p-4 rounded-lg text-center">
                              <div className="w-32 h-32 bg-gray-200 mx-auto mb-2 flex items-center justify-center text-gray-500 text-xs">
                                QR Code
                                <br />
                                {cryptoPrices[selectedCrypto].symbol}
                              </div>
                              <p className="text-xs text-gray-600">Scan to send {cryptoPrices[selectedCrypto].symbol}</p>
                            </div>
                          )}

                          <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                            <div className="flex items-start space-x-3">
                              <Clock className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                              <div>
                                <h6 className="font-medium text-warning mb-1">Transaction Info</h6>
                                <ul className="text-sm text-fg-default space-y-1">
                                  <li>• Network: {cryptoPrices[selectedCrypto].network}</li>
                                  <li>• Confirmation Time: {cryptoPrices[selectedCrypto].confirmations}</li>
                                  <li>• Network Fees: {cryptoPrices[selectedCrypto].fees}</li>
                                  <li>• Rate valid for: 15 minutes</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Security Notice */}
                  <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <Shield className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-accent mb-1">
                          {paymentMethod === 'crypto' ? 'Blockchain Security' : 'Secure Payment'}
                        </h4>
                        <p className="text-sm text-fg-default">
                          {paymentMethod === 'crypto' 
                            ? 'All cryptocurrency transactions are secured by blockchain technology. Transactions are irreversible once confirmed.'
                            : 'Your payment information is encrypted and secure. The bounty will be transferred immediately to the solution author.'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex flex-col sm:flex-row items-center justify-between mt-8 pt-6 border-t border-default gap-4 sm:gap-0">
                <div className="flex items-center space-x-4 w-full sm:w-auto">
                  {currentStep > 1 && (
                    <button
                      onClick={prevStep}
                      disabled={isProcessing}
                      className="px-6 py-3 bg-canvas-subtle border border-default text-fg-default rounded-lg hover:border-border-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                    >
                      Previous
                    </button>
                  )}
                  <button
                    onClick={handleCloseModal}
                    disabled={isProcessing}
                    className="px-6 py-3 text-fg-muted hover:text-danger transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>

                <div className="w-full sm:w-auto">
                  {currentStep < 2 ? (
                    <button
                      onClick={nextStep}
                      disabled={!validateStep(currentStep) || isProcessing}
                      className={`px-8 py-3 rounded-lg font-bold transition-colors flex items-center justify-center space-x-2 w-full sm:w-auto ${
                        validateStep(currentStep) && !isProcessing
                          ? 'bg-success text-white hover:opacity-90'
                          : 'bg-canvas-subtle text-fg-muted cursor-not-allowed'
                      }`}
                    >
                      <span>Next Step</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleAccept}
                      disabled={!validateStep(2) || isProcessing}
                      className={`px-8 py-3 rounded-lg font-bold transition-colors flex items-center justify-center space-x-2 w-full sm:w-auto ${
                        validateStep(2) && !isProcessing
                          ? 'bg-success text-white hover:opacity-90'
                          : 'bg-canvas-subtle text-fg-muted cursor-not-allowed'
                      }`}
                    >
                      {paymentMethod === 'crypto' ? <Bitcoin className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
                      <span>
                        {paymentMethod === 'crypto' 
                          ? `Send ${formatCryptoAmount(formData.cryptoAmount, cryptoPrices[selectedCrypto].symbol)} ${cryptoPrices[selectedCrypto].symbol}`
                          : `Accept & Pay $${formData.bountyAmount}`
                        }
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-canvas-default border border-success/30 rounded-2xl w-full max-w-md relative overflow-hidden shadow-2xl">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-success/5 via-transparent to-accent/5 animate-pulse"></div>
            
            <div className="p-8 relative z-10">
              {/* Success Icon */}
              <div className="text-center mb-6">
                <div className="relative inline-flex items-center justify-center w-20 h-20 bg-success/20 rounded-full mb-4">
                  <CheckCircle className="w-12 h-12 text-success animate-pulse" />
                  <div className="absolute inset-0 bg-success/20 rounded-full animate-ping"></div>
                </div>
                <h2 className="text-3xl font-bold text-fg-default mb-2">
                  Solution Accepted! 🎉
                </h2>
                <p className="text-fg-muted text-lg">
                  {paymentMethod === 'crypto' ? 'Crypto payment sent successfully' : 'Bounty awarded successfully'}
                </p>
              </div>

              {/* Payment Details */}
              <div className="bg-canvas-overlay border border-default rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={solution.author.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'}
                      alt={solution.author.username}
                      className="w-10 h-10 rounded-full border border-default"
                    />
                    <div>
                      <h3 className="font-bold text-fg-default">{solution.author.username}</h3>
                      <p className="text-sm text-fg-muted">Solution Author</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-success font-bold text-xl">
                      {paymentMethod === 'crypto' ? <Bitcoin className="w-5 h-5" /> : <DollarSign className="w-5 h-5" />}
                      <span>
                        {paymentMethod === 'crypto' 
                          ? `${formatCryptoAmount(formData.cryptoAmount, cryptoPrices[selectedCrypto].symbol)} ${cryptoPrices[selectedCrypto].symbol}`
                          : formData.bountyAmount
                        }
                      </span>
                    </div>
                    <div className="text-xs text-fg-muted">
                      {paymentMethod === 'crypto' ? 'Crypto Sent' : 'Bounty Awarded'}
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 text-success mb-2">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-bold">
                      {paymentMethod === 'crypto' ? 'Blockchain Transaction Confirmed!' : 'Payment Processed Successfully!'}
                    </span>
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <p className="text-sm text-fg-muted">
                    {paymentMethod === 'crypto' 
                      ? `The ${cryptoPrices[selectedCrypto].symbol} has been sent to ${solution.author.username}'s wallet`
                      : `The bounty has been transferred to ${solution.author.username}'s account`
                    }
                  </p>
                  {remainingBounty - formData.bountyAmount > 0 && (
                    <p className="text-sm text-warning mt-2">
                      Remaining bounty: ${remainingBounty - formData.bountyAmount} available for other solutions
                    </p>
                  )}
                </div>
              </div>

              <div className="text-center">
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="bg-success text-white px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center space-x-2 mx-auto"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>Continue</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SolutionAcceptModal;