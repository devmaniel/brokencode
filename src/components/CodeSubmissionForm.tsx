import React, { useState, useEffect } from 'react';
import {
  Code,
  DollarSign,
  Tag,
  Save,
  Send,
  AlertTriangle,
  CheckCircle,
  Plus,
  Minus,
  FileText,
  Zap,
  Target,
  Skull,
  Info
} from 'lucide-react';
import { User } from '../types';
import CodeEditor from './CodeEditor';

interface CodeSubmissionFormProps {
  user: User;
  onSubmit: (submission: any) => void;
  onCancel: () => void;
}

const CodeSubmissionForm: React.FC<CodeSubmissionFormProps> = ({ user, onSubmit, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    code: '',
    language: 'JavaScript',
    difficulty: 'easy',
    bounty: 50,
    tags: [''],
    category: 'bug',
    isPublic: true,
    allowComments: true
  });
  const [preview, setPreview] = useState(false);
  const [hasRead, setHasRead] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const languages = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go',
    'Rust', 'TypeScript', 'Swift', 'Kotlin', 'Scala', 'R', 'SQL', 'CSS', 'HTML'
  ];

  // Bounty ranges based on user level and difficulty
  const getBountyRanges = (userLevel: number) => {
    const baseMultiplier = Math.floor(userLevel / 10) + 1; // Every 10 levels increases multiplier
    
    return {
      easy: {
        min: 1 * baseMultiplier,
        max: 3 * baseMultiplier,
        label: 'Easy',
        color: 'text-green-400',
        description: 'Simple bugs, obvious fixes'
      },
      medium: {
        min: 4 * baseMultiplier,
        max: 6 * baseMultiplier,
        label: 'Medium',
        color: 'text-yellow-400',
        description: 'Moderate complexity, some thinking required'
      },
      hard: {
        min: 7 * baseMultiplier,
        max: 12 * baseMultiplier,
        label: 'Hard',
        color: 'text-red-400',
        description: 'Complex issues, advanced knowledge needed'
      },
      nightmare: {
        min: 13 * baseMultiplier,
        max: 17 * baseMultiplier,
        label: 'Nightmare',
        color: 'text-purple-400',
        description: 'Cursed code that haunts dreams'
      }
    };
  };

  const bountyRanges = getBountyRanges(user.level);

  // Auto-determine difficulty based on bounty amount
  const getDifficultyFromBounty = (amount: number) => {
    if (amount >= bountyRanges.nightmare.min) return 'nightmare';
    if (amount >= bountyRanges.hard.min) return 'hard';
    if (amount >= bountyRanges.medium.min) return 'medium';
    return 'easy';
  };

  // Update difficulty when bounty changes
  useEffect(() => {
    const newDifficulty = getDifficultyFromBounty(formData.bounty);
    if (newDifficulty !== formData.difficulty) {
      setFormData(prev => ({ ...prev, difficulty: newDifficulty }));
    }
  }, [formData.bounty]);

  const categories = [
    { value: 'bug', label: 'Bug Fix', icon: '🐛', description: 'Code that doesn\'t work as expected' },
    { value: 'optimization', label: 'Optimization', icon: '⚡', description: 'Code that works but could be better' },
    { value: 'refactor', label: 'Refactoring', icon: '🔧', description: 'Code that needs restructuring' },
    { value: 'security', label: 'Security', icon: '🔒', description: 'Code with security vulnerabilities' },
    { value: 'style', label: 'Code Style', icon: '🎨', description: 'Code that violates best practices' },
    { value: 'wtf', label: 'WTF Code', icon: '💀', description: 'Code that makes no sense' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBountyChange = (value: number) => {
    // Ensure bounty is within valid range
    const maxBounty = bountyRanges.nightmare.max;
    const minBounty = bountyRanges.easy.min;
    const clampedValue = Math.max(minBounty, Math.min(maxBounty, value));
    
    setFormData(prev => ({ ...prev, bounty: clampedValue }));
  };

  const handleTagChange = (index: number, value: string) => {
    const newTags = [...formData.tags];
    newTags[index] = value;
    setFormData(prev => ({ ...prev, tags: newTags }));
  };

  const addTag = () => {
    if (formData.tags.length < 10) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, ''] }));
    }
  };

  const removeTag = (index: number) => {
    if (formData.tags.length > 1) {
      const newTags = formData.tags.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, tags: newTags }));
    }
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return formData.title.trim() !== '' && formData.description.trim() !== '';
      case 2:
        return formData.code.trim() !== '' && formData.code.length >= 10;
      case 3:
        return formData.bounty >= bountyRanges.easy.min && formData.tags.some(tag => tag.trim() !== '');
      case 4:
        return hasRead && agreedToTerms;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    const cleanTags = formData.tags.filter(tag => tag.trim() !== '');
    const submission = {
      ...formData,
      tags: cleanTags,
      author: user,
      createdAt: new Date().toISOString()
    };
    onSubmit(submission);
  };

  const getCurrentDifficultyInfo = () => {
    return bountyRanges[formData.difficulty as keyof typeof bountyRanges];
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {[1, 2, 3, 4].map((step) => (
        <div key={step} className="flex items-center">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${
            step === currentStep ? 'bg-success text-white' :
            step < currentStep ? 'bg-success/20 text-success border border-success' :
            'bg-canvas-subtle text-fg-muted border border-default'
          }`}>
            {step < currentStep ? <CheckCircle className="w-5 h-5" /> : step}
          </div>
          {step < 4 && (
            <div className={`w-12 h-1 mx-2 transition-colors ${
              step < currentStep ? 'bg-success' : 'bg-border-default'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4 flex items-center justify-center space-x-3 break-words">
          <Skull className="w-10 h-10 text-red-500 flex-shrink-0" />
          <span>Submit Your Code Horror</span>
        </h1>
        <p className="text-gray-400 text-lg">Share your cursed code and let others fix it for bounties</p>
      </div>

      <StepIndicator />

      <div className="bg-gray-900 border border-gray-700 rounded-lg p-8">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Basic Information</h2>
              <p className="text-gray-400">Tell us about your code horror</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="e.g., The Infinite Loop of Doom"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
                maxLength={100}
              />
              <div className="text-xs text-gray-500 mt-1">{formData.title.length}/100 characters</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe what's wrong with your code, what it should do, and any context that might help..."
                rows={4}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors resize-none"
                maxLength={500}
              />
              <div className="text-xs text-gray-500 mt-1">{formData.description.length}/500 characters</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.value}
                      onClick={() => handleInputChange('category', category.value)}
                      className={`p-3 rounded-lg border transition-colors text-left ${
                        formData.category === category.value
                          ? 'border-green-400 bg-green-400/10 text-green-400'
                          : 'border-gray-600 bg-gray-800 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-lg mb-1">{category.icon}</div>
                      <div className="font-medium text-sm">{category.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
                <select
                  value={formData.language}
                  onChange={(e) => handleInputChange('language', e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-green-400 focus:outline-none"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Code Input */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Your Cursed Code</h2>
              <p className="text-gray-400">Enter your code in the editor below</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-300">
                  <Code className="w-4 h-4 inline mr-2" />
                  Code *
                </label>
                <div className="text-xs text-gray-500">
                  Language: <span className="text-green-400">{formData.language}</span>
                </div>
              </div>

              <CodeEditor
                code={formData.code}
                language={formData.language}
                onChange={(code) => handleInputChange('code', code)}
                placeholder="// Paste your cursed code here..."
                lineCount={15}
                showCopyButton={false}
                showDownloadButton={false}
                showFullscreenButton={false}
              />
            </div>

            {/* Step 2 Tips */}
            <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Zap className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-accent mb-1">Code Quality Tips</h4>
                  <ul className="text-sm text-fg-default space-y-1">
                    <li>• Make sure your code actually has the issue you're describing</li>
                    <li>• Include enough context for others to understand the problem</li>
                    <li>• The more cursed your code, the more interesting it is to fix</li>
                    <li>• Consider adding comments to explain what's supposed to happen</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Bounty and Tags */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Bounty & Details</h2>
              <p className="text-gray-400">Set your bounty and add tags</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <DollarSign className="w-4 h-4 inline mr-2" />
                    Bounty Amount *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={formData.bounty}
                      onChange={(e) => handleBountyChange(parseInt(e.target.value) || 0)}
                      min={bountyRanges.easy.min}
                      max={bountyRanges.nightmare.max}
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-white focus:border-green-400 focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Range: ${bountyRanges.easy.min} - ${bountyRanges.nightmare.max} (Level {user.level})
                  </div>
                  <div className="text-xs text-green-400 mt-1">Your balance: ${user.balance.toFixed(2)}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Tag className="w-4 h-4 inline mr-2" />
                    Tags *
                  </label>
                  <div className="space-y-2">
                    {formData.tags.map((tag, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={tag}
                          onChange={(e) => handleTagChange(index, e.target.value)}
                          placeholder="e.g., infinite-loop, javascript, cursed"
                          className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none transition-colors"
                          maxLength={20}
                        />
                        {formData.tags.length > 1 && (
                          <button
                            onClick={() => removeTag(index)}
                            className="p-2 text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                    {formData.tags.length < 10 && (
                      <button
                        onClick={addTag}
                        className="flex items-center space-x-2 text-green-400 hover:text-green-300 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Tag</span>
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Add up to 10 tags to help others find your code</div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Auto-Selected Difficulty */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Target className="w-4 h-4 inline mr-2" />
                    Difficulty (Auto-Selected)
                  </label>
                  <div className="bg-gray-800 border border-gray-600 rounded-lg p-4">
                    <div className={`flex items-center space-x-3 mb-3`}>
                      <div className={`w-3 h-3 rounded-full ${
                        formData.difficulty === 'easy' ? 'bg-green-400' :
                        formData.difficulty === 'medium' ? 'bg-yellow-400' :
                        formData.difficulty === 'hard' ? 'bg-red-400' :
                        'bg-purple-400'
                      }`}></div>
                      <span className={`font-bold text-lg ${getCurrentDifficultyInfo().color}`}>
                        {getCurrentDifficultyInfo().label}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-3">{getCurrentDifficultyInfo().description}</p>
                    <div className="bg-gray-700 rounded p-3">
                      <div className="flex items-center space-x-2 text-sm">
                        <Info className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-400">Bounty Range:</span>
                        <span className="text-white font-mono">
                          ${getCurrentDifficultyInfo().min} - ${getCurrentDifficultyInfo().max}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bounty Ranges Info */}
                <div className="bg-gray-800 border border-gray-600 rounded-lg p-4">
                  <h4 className="font-bold mb-3 text-gray-300">Bounty Ranges (Level {user.level})</h4>
                  <div className="space-y-2">
                    {Object.entries(bountyRanges).map(([key, range]) => (
                      <div key={key} className="flex items-center justify-between text-sm">
                        <span className={range.color}>{range.label}</span>
                        <span className="text-gray-400 font-mono">${range.min} - ${range.max}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <p className="text-xs text-gray-500">
                      Higher levels unlock higher bounty ranges
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) => handleInputChange('isPublic', e.target.checked)}
                  className="rounded border-gray-600 bg-gray-800 text-green-400 focus:ring-green-400"
                />
                <label htmlFor="isPublic" className="text-sm text-gray-300">
                  Make this submission public (visible to all users)
                </label>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="allowComments"
                  checked={formData.allowComments}
                  onChange={(e) => handleInputChange('allowComments', e.target.checked)}
                  className="rounded border-gray-600 bg-gray-800 text-green-400 focus:ring-green-400"
                />
                <label htmlFor="allowComments" className="text-sm text-gray-300">
                  Allow comments and discussions
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review and Submit */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Review & Submit</h2>
              <p className="text-gray-400">Double-check everything before submitting</p>
            </div>

            <div className="bg-gray-800 border border-gray-600 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-4 break-words">{formData.title}</h3>
              <p className="text-gray-400 mb-4 break-words">{formData.description}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">${formData.bounty}</div>
                  <div className="text-xs text-gray-400">Bounty</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold">{formData.language}</div>
                  <div className="text-xs text-gray-400">Language</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold capitalize ${getCurrentDifficultyInfo().color}`}>
                    {formData.difficulty}
                  </div>
                  <div className="text-xs text-gray-400">Difficulty</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold">{formData.tags.filter(t => t.trim()).length}</div>
                  <div className="text-xs text-gray-400">Tags</div>
                </div>
              </div>

              <CodeEditor
                code={formData.code}
                language={formData.language}
                readOnly={true}
                maxHeight="500px"
                cursed={true}
              />

              <div className="flex flex-wrap gap-2 mt-4">
                {formData.tags.filter(tag => tag.trim()).map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-400 mb-1">Before You Submit</h4>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Make sure your code actually has the issue you're describing</li>
                    <li>• Provide enough context for others to understand the problem</li>
                    <li>• Your bounty will be deducted from your balance once submitted</li>
                    <li>• You can't edit the submission after it's posted</li>
                    <li>• Difficulty is automatically set based on your bounty amount</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="hasRead"
                  checked={hasRead}
                  onChange={(e) => setHasRead(e.target.checked)}
                  className="mt-1 rounded border-gray-600 bg-gray-800 text-green-400 focus:ring-green-400"
                />
                <label htmlFor="hasRead" className="text-sm text-gray-300">
                  I have carefully read and understood the submission requirements
                </label>
              </div>

              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="agreedToTerms"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-1 rounded border-gray-600 bg-gray-800 text-green-400 focus:ring-green-400"
                />
                <label htmlFor="agreedToTerms" className="text-sm text-gray-300">
                  I confirm this is my original work and agree to the platform's terms and conditions
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-700">
          <div className="flex items-center space-x-4">
            {currentStep > 1 && (
              <button
                onClick={prevStep}
                className="px-6 py-3 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg hover:border-gray-500 transition-colors"
              >
                Previous
              </button>
            )}
            <button
              onClick={onCancel}
              className="px-6 py-3 text-gray-400 hover:text-red-400 transition-colors"
            >
              Cancel
            </button>
          </div>

          <div className="flex items-center space-x-4">
            {currentStep < 4 ? (
              <button
                onClick={nextStep}
                disabled={!validateStep(currentStep)}
                className={`px-6 py-3 rounded-lg font-bold transition-colors ${
                  validateStep(currentStep)
                    ? 'bg-green-400 text-black hover:bg-green-300'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                Next Step
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={formData.bounty > user.balance || !validateStep(4)}
                className={`px-8 py-3 rounded-lg font-bold transition-colors flex items-center space-x-2 ${
                  formData.bounty > user.balance || !validateStep(4)
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    : 'bg-red-500 text-white hover:bg-red-400'
                }`}
              >
                <Send className="w-5 h-5" />
                <span>Submit Horror</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeSubmissionForm;