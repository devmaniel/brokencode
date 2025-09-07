import { supabase } from '../lib/supabase';
import { v4 as uuidv4 } from 'uuid';
import { CodeSubmission, User, Solution, Comment } from '../types';

// Fetch all code submissions for a specific user
export const getUserCodeSubmissions = async (userId: string): Promise<CodeSubmission[]> => {
  try {
    const { data: submissions, error } = await supabase
      .from('code_submissions')
      .select(`
        *,
        solutions:solutions(
          id,
          author_id,
          code,
          description,
          explanation,
          votes,
          status,
          created_at,
          submitted_at,
          reviewed_at,
          bounty_awarded,
          is_editable,
          creator_comment,
          test_cases,
          improvements
        ),
        comments:comments(
          id,
          author_id,
          content,
          votes,
          created_at,
          parent_id
        )
      `)
      .eq('author_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user submissions:', error);
      throw error;
    }

    // Process and format the data to match our frontend types
    const formattedSubmissions: CodeSubmission[] = await Promise.all(
      (submissions || []).map(async (submission) => {
        // Get author details
        const { data: authorData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', submission.author_id)
          .single();

        // Get author stats
        const { data: authorStats } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', submission.author_id)
          .single();

        // Get author badges
        const { data: authorBadges } = await supabase
          .from('user_badges')
          .select(`
            id,
            unlocked_at,
            badges:badge_id(
              id,
              name,
              description,
              icon,
              rarity,
              category
            )
          `)
          .eq('user_id', submission.author_id);

        // Format badges
        const badges = (authorBadges || []).map((badge) => ({
          id: badge.badges.id,
          name: badge.badges.name,
          description: badge.badges.description,
          icon: badge.badges.icon,
          rarity: badge.badges.rarity as 'common' | 'rare' | 'epic' | 'legendary',
          unlockedAt: badge.unlocked_at,
          category: badge.badges.category as 'code-creator' | 'bounty-hunter' | 'community' | 'achievement'
        }));

        // Format author
        const author: User = {
          id: authorData?.id || submission.author_id,
          username: authorData?.username || 'Unknown User',
          email: authorData?.email || '',
          avatar: authorData?.avatar_url || '',
          level: authorData?.level || 1,
          xp: authorData?.xp || 0,
          balance: authorData?.balance || 0,
          totalEarned: authorData?.total_earned || 0,
          rank: authorData?.rank || 'Newbie',
          badges: badges,
          joinedAt: authorData?.joined_at || new Date().toISOString(),
          stats: {
            codeSubmissions: authorStats?.code_submissions || 0,
            bountiesHunted: authorStats?.bounties_hunted || 0,
            successfulFixes: authorStats?.successful_fixes || 0,
            totalVotes: authorStats?.total_votes || 0,
            averageRating: authorStats?.average_rating || 0,
            streakDays: authorStats?.streak_days || 0
          }
        };

        // Process solutions
        const solutions = await Promise.all(
          (submission.solutions || []).map(async (solution) => {
            // Get solution author details
            const { data: solutionAuthorData } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', solution.author_id)
              .single();

            // Get solution author stats
            const { data: solutionAuthorStats } = await supabase
              .from('user_stats')
              .select('*')
              .eq('user_id', solution.author_id)
              .single();

            // Format solution author
            const solutionAuthor: User = {
              id: solutionAuthorData?.id || solution.author_id,
              username: solutionAuthorData?.username || 'Unknown User',
              email: solutionAuthorData?.email || '',
              avatar: solutionAuthorData?.avatar_url || '',
              level: solutionAuthorData?.level || 1,
              xp: solutionAuthorData?.xp || 0,
              balance: solutionAuthorData?.balance || 0,
              totalEarned: solutionAuthorData?.total_earned || 0,
              rank: solutionAuthorData?.rank || 'Newbie',
              badges: [],
              joinedAt: solutionAuthorData?.joined_at || new Date().toISOString(),
              stats: {
                codeSubmissions: solutionAuthorStats?.code_submissions || 0,
                bountiesHunted: solutionAuthorStats?.bounties_hunted || 0,
                successfulFixes: solutionAuthorStats?.successful_fixes || 0,
                totalVotes: solutionAuthorStats?.total_votes || 0,
                averageRating: solutionAuthorStats?.average_rating || 0,
                streakDays: solutionAuthorStats?.streak_days || 0
              }
            };

            return {
              id: solution.id,
              author: solutionAuthor,
              code: solution.code,
              description: solution.description,
              explanation: solution.explanation,
              votes: solution.votes,
              status: solution.status as 'pending' | 'accepted' | 'rejected' | 'under_review',
              createdAt: solution.created_at,
              submittedAt: solution.submitted_at,
              reviewedAt: solution.reviewed_at || undefined,
              bountyAwarded: solution.bounty_awarded || undefined,
              isEditable: solution.is_editable,
              submissionId: submission.id,
              creatorComment: solution.creator_comment || undefined,
              testCases: solution.test_cases || undefined,
              improvements: solution.improvements || undefined
            };
          })
        );

        // Process comments (simplified for now)
        const comments = (submission.comments || []).map((comment) => ({
          id: comment.id,
          author: author, // Simplified - in a real app you'd fetch the actual comment author
          content: comment.content,
          votes: comment.votes,
          createdAt: comment.created_at,
          replies: [] // Simplified - in a real app you'd process nested comments
        }));

        return {
          id: submission.id,
          title: submission.title,
          description: submission.description,
          code: submission.code,
          language: submission.language,
          author: author,
          bounty: submission.bounty,
          votes: submission.votes,
          status: submission.status as 'open' | 'in_progress' | 'solved' | 'closed',
          difficulty: submission.difficulty as 'easy' | 'medium' | 'hard' | 'nightmare',
          tags: submission.tags || [],
          createdAt: submission.created_at,
          updatedAt: submission.updated_at,
          solutions: solutions,
          comments: comments,
          views: submission.views
        };
      })
    );

    return formattedSubmissions;
  } catch (error) {
    console.error('Error in getUserCodeSubmissions:', error);
    throw error;
  }
};

// Fetch all code submissions
export const getAllCodeSubmissions = async (): Promise<CodeSubmission[]> => {
  try {
    const { data: submissions, error } = await supabase
      .from('code_submissions')
      .select(`
        *,
        solutions:solutions(
          id,
          author_id,
          code,
          description,
          explanation,
          votes,
          status,
          created_at,
          submitted_at,
          reviewed_at,
          bounty_awarded,
          is_editable,
          creator_comment,
          test_cases,
          improvements
        ),
        comments:comments(
          id,
          author_id,
          content,
          votes,
          created_at,
          parent_id
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all submissions:', error);
      throw error;
    }

    // Process and format the data to match our frontend types
    const formattedSubmissions: CodeSubmission[] = await Promise.all(
      (submissions || []).map(async (submission) => {
        // Get author details
        const { data: authorData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', submission.author_id)
          .single();

        // Get author stats
        const { data: authorStats } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', submission.author_id)
          .single();

        // Get author badges
        const { data: authorBadges } = await supabase
          .from('user_badges')
          .select(`
            id,
            unlocked_at,
            badges:badge_id(
              id,
              name,
              description,
              icon,
              rarity,
              category
            )
          `)
          .eq('user_id', submission.author_id);

        // Format badges
        const badges = (authorBadges || []).map((badge) => ({
          id: badge.badges.id,
          name: badge.badges.name,
          description: badge.badges.description,
          icon: badge.badges.icon,
          rarity: badge.badges.rarity as 'common' | 'rare' | 'epic' | 'legendary',
          unlockedAt: badge.unlocked_at,
          category: badge.badges.category as 'code-creator' | 'bounty-hunter' | 'community' | 'achievement'
        }));

        // Format author
        const author: User = {
          id: authorData?.id || submission.author_id,
          username: authorData?.username || 'Unknown User',
          email: authorData?.email || '',
          avatar: authorData?.avatar_url || '',
          level: authorData?.level || 1,
          xp: authorData?.xp || 0,
          balance: authorData?.balance || 0,
          totalEarned: authorData?.total_earned || 0,
          rank: authorData?.rank || 'Newbie',
          badges: badges,
          joinedAt: authorData?.joined_at || new Date().toISOString(),
          stats: {
            codeSubmissions: authorStats?.code_submissions || 0,
            bountiesHunted: authorStats?.bounties_hunted || 0,
            successfulFixes: authorStats?.successful_fixes || 0,
            totalVotes: authorStats?.total_votes || 0,
            averageRating: authorStats?.average_rating || 0,
            streakDays: authorStats?.streak_days || 0
          }
        };

        // Process solutions
        const solutions = await Promise.all(
          (submission.solutions || []).map(async (solution) => {
            // Get solution author details
            const { data: solutionAuthorData } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', solution.author_id)
              .single();

            // Get solution author stats
            const { data: solutionAuthorStats } = await supabase
              .from('user_stats')
              .select('*')
              .eq('user_id', solution.author_id)
              .single();

            // Format solution author
            const solutionAuthor: User = {
              id: solutionAuthorData?.id || solution.author_id,
              username: solutionAuthorData?.username || 'Unknown User',
              email: solutionAuthorData?.email || '',
              avatar: solutionAuthorData?.avatar_url || '',
              level: solutionAuthorData?.level || 1,
              xp: solutionAuthorData?.xp || 0,
              balance: solutionAuthorData?.balance || 0,
              totalEarned: solutionAuthorData?.total_earned || 0,
              rank: solutionAuthorData?.rank || 'Newbie',
              badges: [],
              joinedAt: solutionAuthorData?.joined_at || new Date().toISOString(),
              stats: {
                codeSubmissions: solutionAuthorStats?.code_submissions || 0,
                bountiesHunted: solutionAuthorStats?.bounties_hunted || 0,
                successfulFixes: solutionAuthorStats?.successful_fixes || 0,
                totalVotes: solutionAuthorStats?.total_votes || 0,
                averageRating: solutionAuthorStats?.average_rating || 0,
                streakDays: solutionAuthorStats?.streak_days || 0
              }
            };

            return {
              id: solution.id,
              author: solutionAuthor,
              code: solution.code,
              description: solution.description,
              explanation: solution.explanation,
              votes: solution.votes,
              status: solution.status as 'pending' | 'accepted' | 'rejected' | 'under_review',
              createdAt: solution.created_at,
              submittedAt: solution.submitted_at,
              reviewedAt: solution.reviewed_at || undefined,
              bountyAwarded: solution.bounty_awarded || undefined,
              isEditable: solution.is_editable,
              submissionId: submission.id,
              creatorComment: solution.creator_comment || undefined,
              testCases: solution.test_cases || undefined,
              improvements: solution.improvements || undefined
            };
          })
        );

        // Process comments (simplified for now)
        const comments = await Promise.all(
          (submission.comments || []).map(async (comment) => {
            // Get comment author details
            const { data: commentAuthorData } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', comment.author_id)
              .single();

            // Format comment author
            const commentAuthor: User = {
              id: commentAuthorData?.id || comment.author_id,
              username: commentAuthorData?.username || 'Unknown User',
              email: commentAuthorData?.email || '',
              avatar: commentAuthorData?.avatar_url || '',
              level: commentAuthorData?.level || 1,
              xp: commentAuthorData?.xp || 0,
              balance: commentAuthorData?.balance || 0,
              totalEarned: commentAuthorData?.total_earned || 0,
              rank: commentAuthorData?.rank || 'Newbie',
              badges: [],
              joinedAt: commentAuthorData?.joined_at || new Date().toISOString(),
              stats: {
                codeSubmissions: 0,
                bountiesHunted: 0,
                successfulFixes: 0,
                totalVotes: 0,
                averageRating: 0,
                streakDays: 0
              }
            };

            return {
              id: comment.id,
              author: commentAuthor,
              content: comment.content,
              votes: comment.votes,
              createdAt: comment.created_at,
              replies: [] // Simplified - in a real app you'd process nested comments
            };
          })
        );

        return {
          id: submission.id,
          title: submission.title,
          description: submission.description,
          code: submission.code,
          language: submission.language,
          author: author,
          bounty: submission.bounty,
          votes: submission.votes,
          status: submission.status as 'open' | 'in_progress' | 'solved' | 'closed',
          difficulty: submission.difficulty as 'easy' | 'medium' | 'hard' | 'nightmare',
          tags: submission.tags || [],
          createdAt: submission.created_at,
          updatedAt: submission.updated_at,
          solutions: solutions,
          comments: comments,
          views: submission.views
        };
      })
    );

    return formattedSubmissions;
  } catch (error) {
    console.error('Error in getAllCodeSubmissions:', error);
    throw error;
  }
};

// Create a new code submission
export const createCodeSubmission = async (
  submission: Omit<CodeSubmission, 'id' | 'createdAt' | 'updatedAt' | 'solutions' | 'comments' | 'views'>
): Promise<CodeSubmission> => {
  try {
    const id = uuidv4();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('code_submissions')
      .insert({
        id,
        title: submission.title,
        description: submission.description,
        code: submission.code,
        language: submission.language,
        author_id: submission.author.id,
        bounty: submission.bounty,
        votes: 0,
        status: submission.status || 'open',
        difficulty: submission.difficulty,
        tags: submission.tags || [],
        created_at: now,
        updated_at: now,
        views: 0
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating code submission:', error);
      throw error;
    }

    // Update user stats
    await supabase.rpc('increment_user_code_submissions', {
      p_user_id: submission.author.id
    });

    // Deduct bounty from user balance
    await supabase
      .from('profiles')
      .update({
        balance: submission.author.balance - submission.bounty,
        updated_at: now
      })
      .eq('id', submission.author.id);

    // Return the created submission in the format expected by the frontend
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      code: data.code,
      language: data.language,
      author: submission.author,
      bounty: data.bounty,
      votes: data.votes,
      status: data.status,
      difficulty: data.difficulty,
      tags: data.tags,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      solutions: [],
      comments: [],
      views: data.views
    };
  } catch (error) {
    console.error('Error in createCodeSubmission:', error);
    throw error;
  }
};

// Create a new solution
export const createSolution = async (
  solution: {
    code: string;
    description: string;
    explanation: string;
    submissionId: string;
    authorId: string;
    testCases?: string;
    improvements?: string;
  }
): Promise<Solution> => {
  try {
    const id = uuidv4();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('solutions')
      .insert({
        id,
        submission_id: solution.submissionId,
        author_id: solution.authorId,
        code: solution.code,
        description: solution.description,
        explanation: solution.explanation,
        votes: 0,
        status: 'pending',
        is_editable: false,
        created_at: now,
        submitted_at: now,
        test_cases: solution.testCases,
        improvements: solution.improvements
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating solution:', error);
      throw error;
    }

    // Update user stats
    await supabase.rpc('increment_user_bounties_hunted', {
      p_user_id: solution.authorId
    });

    // Update submission status to in_progress if it was open
    const { data: submissionData } = await supabase
      .from('code_submissions')
      .select('status')
      .eq('id', solution.submissionId)
      .single();

    if (submissionData && submissionData.status === 'open') {
      await supabase
        .from('code_submissions')
        .update({ status: 'in_progress', updated_at: now })
        .eq('id', solution.submissionId);
    }

    // Get author details for the return value
    const { data: authorData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', solution.authorId)
      .single();

    // Format the solution for return
    return {
      id: data.id,
      author: {
        id: authorData?.id || solution.authorId,
        username: authorData?.username || 'Unknown User',
        email: authorData?.email || '',
        avatar: authorData?.avatar_url || '',
        level: authorData?.level || 1,
        xp: authorData?.xp || 0,
        balance: authorData?.balance || 0,
        totalEarned: authorData?.total_earned || 0,
        rank: authorData?.rank || 'Newbie',
        badges: [],
        joinedAt: authorData?.joined_at || new Date().toISOString(),
        stats: {
          codeSubmissions: 0,
          bountiesHunted: 0,
          successfulFixes: 0,
          totalVotes: 0,
          averageRating: 0,
          streakDays: 0
        }
      },
      code: data.code,
      description: data.description,
      explanation: data.explanation,
      votes: data.votes,
      status: data.status as 'pending' | 'accepted' | 'rejected' | 'under_review',
      createdAt: data.created_at,
      submittedAt: data.submitted_at,
      isEditable: data.is_editable,
      submissionId: data.submission_id,
      testCases: data.test_cases,
      improvements: data.improvements
    };
  } catch (error) {
    console.error('Error in createSolution:', error);
    throw error;
  }
};

// Accept a solution
export const acceptSolution = async (
  solutionId: string,
  comment: string,
  bountyAmount: number,
  submissionId: string,
  solutionAuthorId: string,
  submissionAuthorId: string
): Promise<void> => {
  try {
    const now = new Date().toISOString();
    
    // 1. Update the solution status
    const { error: solutionError } = await supabase
      .from('solutions')
      .update({
        status: 'accepted',
        bounty_awarded: bountyAmount,
        creator_comment: comment,
        reviewed_at: now
      })
      .eq('id', solutionId);
    
    if (solutionError) throw solutionError;
    
    // 2. Get current balances
    const { data: submissionAuthor, error: submissionAuthorError } = await supabase
      .from('profiles')
      .select('balance, total_earned')
      .eq('id', submissionAuthorId)
      .single();
    
    if (submissionAuthorError) throw submissionAuthorError;
    
    const { data: solutionAuthor, error: solutionAuthorError } = await supabase
      .from('profiles')
      .select('balance, total_earned')
      .eq('id', solutionAuthorId)
      .single();
    
    if (solutionAuthorError) throw solutionAuthorError;
    
    // 3. Update the submission author's balance (deduct bounty)
    const { error: updateSubmissionAuthorError } = await supabase
      .from('profiles')
      .update({
        balance: Number(submissionAuthor.balance) - bountyAmount,
        updated_at: now
      })
      .eq('id', submissionAuthorId);
    
    if (updateSubmissionAuthorError) throw updateSubmissionAuthorError;
    
    // 4. Update the solution author's balance and total earned (add bounty)
    const { error: updateSolutionAuthorError } = await supabase
      .from('profiles')
      .update({
        balance: Number(solutionAuthor.balance) + bountyAmount,
        total_earned: Number(solutionAuthor.total_earned) + bountyAmount,
        updated_at: now
      })
      .eq('id', solutionAuthorId);
    
    if (updateSolutionAuthorError) throw updateSolutionAuthorError;
    
    // 5. Update the solution author's stats
    await supabase.rpc('increment_user_successful_fixes', {
      p_user_id: solutionAuthorId
    });
    
    // 6. Check if this is the first accepted solution and update submission status if needed
    const { data: acceptedSolutions, error: countError } = await supabase
      .from('solutions')
      .select('id')
      .eq('submission_id', submissionId)
      .eq('status', 'accepted');
    
    if (countError) throw countError;
    
    if (acceptedSolutions && acceptedSolutions.length === 1) {
      // This is the first accepted solution, mark the submission as solved
      const { error: updateSubmissionError } = await supabase
        .from('code_submissions')
        .update({
          status: 'solved',
          updated_at: now
        })
        .eq('id', submissionId);
      
      if (updateSubmissionError) throw updateSubmissionError;
    }
    
  } catch (error) {
    console.error('Error accepting solution:', error);
    throw error;
  }
};

// Reject a solution
export const rejectSolution = async (
  solutionId: string,
  comment?: string,
  submissionId?: string
): Promise<void> => {
  try {
    const now = new Date().toISOString();
    
    // Update the solution status
    const updateData: any = {
      status: 'rejected',
      reviewed_at: now
    };
    
    if (comment) {
      updateData.creator_comment = comment;
    }
    
    const { error } = await supabase
      .from('solutions')
      .update(updateData)
      .eq('id', solutionId);
    
    if (error) {
      console.error('Error rejecting solution:', error);
      throw error;
    }
    
  } catch (error) {
    console.error('Error in rejectSolution:', error);
    throw error;
  }
};

// Get a single code submission by ID
export const getCodeSubmissionById = async (submissionId: string): Promise<CodeSubmission | null> => {
  try {
    const { data: submission, error } = await supabase
      .from('code_submissions')
      .select(`
        *,
        solutions:solutions(
          id,
          author_id,
          code,
          description,
          explanation,
          votes,
          status,
          created_at,
          submitted_at,
          reviewed_at,
          bounty_awarded,
          is_editable,
          creator_comment,
          test_cases,
          improvements
        ),
        comments:comments(
          id,
          author_id,
          content,
          votes,
          created_at,
          parent_id
        )
      `)
      .eq('id', submissionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // PGRST116 is the error code for "no rows returned"
        return null;
      }
      console.error('Error fetching submission:', error);
      throw error;
    }

    // Increment view count
    await supabase
      .from('code_submissions')
      .update({ views: submission.views + 1 })
      .eq('id', submissionId);

    // Get author details
    const { data: authorData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', submission.author_id)
      .single();

    // Get author stats
    const { data: authorStats } = await supabase
      .from('user_stats')
      .select('*')
      .eq('user_id', submission.author_id)
      .single();

    // Get author badges
    const { data: authorBadges } = await supabase
      .from('user_badges')
      .select(`
        id,
        unlocked_at,
        badges:badge_id(
          id,
          name,
          description,
          icon,
          rarity,
          category
        )
      `)
      .eq('user_id', submission.author_id);

    // Format badges
    const badges = (authorBadges || []).map((badge) => ({
      id: badge.badges.id,
      name: badge.badges.name,
      description: badge.badges.description,
      icon: badge.badges.icon,
      rarity: badge.badges.rarity as 'common' | 'rare' | 'epic' | 'legendary',
      unlockedAt: badge.unlocked_at,
      category: badge.badges.category as 'code-creator' | 'bounty-hunter' | 'community' | 'achievement'
    }));

    // Format author
    const author: User = {
      id: authorData?.id || submission.author_id,
      username: authorData?.username || 'Unknown User',
      email: authorData?.email || '',
      avatar: authorData?.avatar_url || '',
      level: authorData?.level || 1,
      xp: authorData?.xp || 0,
      balance: authorData?.balance || 0,
      totalEarned: authorData?.total_earned || 0,
      rank: authorData?.rank || 'Newbie',
      badges: badges,
      joinedAt: authorData?.joined_at || new Date().toISOString(),
      stats: {
        codeSubmissions: authorStats?.code_submissions || 0,
        bountiesHunted: authorStats?.bounties_hunted || 0,
        successfulFixes: authorStats?.successful_fixes || 0,
        totalVotes: authorStats?.total_votes || 0,
        averageRating: authorStats?.average_rating || 0,
        streakDays: authorStats?.streak_days || 0
      }
    };

    // Process solutions
    const solutions = await Promise.all(
      (submission.solutions || []).map(async (solution) => {
        // Get solution author details
        const { data: solutionAuthorData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', solution.author_id)
          .single();

        // Get solution author stats
        const { data: solutionAuthorStats } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', solution.author_id)
          .single();

        // Format solution author
        const solutionAuthor: User = {
          id: solutionAuthorData?.id || solution.author_id,
          username: solutionAuthorData?.username || 'Unknown User',
          email: solutionAuthorData?.email || '',
          avatar: solutionAuthorData?.avatar_url || '',
          level: solutionAuthorData?.level || 1,
          xp: solutionAuthorData?.xp || 0,
          balance: solutionAuthorData?.balance || 0,
          totalEarned: solutionAuthorData?.total_earned || 0,
          rank: solutionAuthorData?.rank || 'Newbie',
          badges: [],
          joinedAt: solutionAuthorData?.joined_at || new Date().toISOString(),
          stats: {
            codeSubmissions: solutionAuthorStats?.code_submissions || 0,
            bountiesHunted: solutionAuthorStats?.bounties_hunted || 0,
            successfulFixes: solutionAuthorStats?.successful_fixes || 0,
            totalVotes: solutionAuthorStats?.total_votes || 0,
            averageRating: solutionAuthorStats?.average_rating || 0,
            streakDays: solutionAuthorStats?.streak_days || 0
          }
        };

        return {
          id: solution.id,
          author: solutionAuthor,
          code: solution.code,
          description: solution.description,
          explanation: solution.explanation,
          votes: solution.votes,
          status: solution.status as 'pending' | 'accepted' | 'rejected' | 'under_review',
          createdAt: solution.created_at,
          submittedAt: solution.submitted_at,
          reviewedAt: solution.reviewed_at || undefined,
          bountyAwarded: solution.bounty_awarded || undefined,
          isEditable: solution.is_editable,
          submissionId: submission.id,
          creatorComment: solution.creator_comment || undefined,
          testCases: solution.test_cases || undefined,
          improvements: solution.improvements || undefined
        };
      })
    );

    // Process comments
    const comments = await Promise.all(
      (submission.comments || []).map(async (comment) => {
        // Get comment author details
        const { data: commentAuthorData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', comment.author_id)
          .single();

        // Format comment author
        const commentAuthor: User = {
          id: commentAuthorData?.id || comment.author_id,
          username: commentAuthorData?.username || 'Unknown User',
          email: commentAuthorData?.email || '',
          avatar: commentAuthorData?.avatar_url || '',
          level: commentAuthorData?.level || 1,
          xp: commentAuthorData?.xp || 0,
          balance: commentAuthorData?.balance || 0,
          totalEarned: commentAuthorData?.total_earned || 0,
          rank: commentAuthorData?.rank || 'Newbie',
          badges: [],
          joinedAt: commentAuthorData?.joined_at || new Date().toISOString(),
          stats: {
            codeSubmissions: 0,
            bountiesHunted: 0,
            successfulFixes: 0,
            totalVotes: 0,
            averageRating: 0,
            streakDays: 0
          }
        };

        // Get replies if this is a parent comment
        let replies = [];
        if (!comment.parent_id) {
          const { data: repliesData } = await supabase
            .from('comments')
            .select('*')
            .eq('parent_id', comment.id);

          if (repliesData && repliesData.length > 0) {
            replies = await Promise.all(
              repliesData.map(async (reply) => {
                // Get reply author details
                const { data: replyAuthorData } = await supabase
                  .from('profiles')
                  .select('*')
                  .eq('id', reply.author_id)
                  .single();

                // Format reply author
                const replyAuthor: User = {
                  id: replyAuthorData?.id || reply.author_id,
                  username: replyAuthorData?.username || 'Unknown User',
                  email: replyAuthorData?.email || '',
                  avatar: replyAuthorData?.avatar_url || '',
                  level: replyAuthorData?.level || 1,
                  xp: replyAuthorData?.xp || 0,
                  balance: replyAuthorData?.balance || 0,
                  totalEarned: replyAuthorData?.total_earned || 0,
                  rank: replyAuthorData?.rank || 'Newbie',
                  badges: [],
                  joinedAt: replyAuthorData?.joined_at || new Date().toISOString(),
                  stats: {
                    codeSubmissions: 0,
                    bountiesHunted: 0,
                    successfulFixes: 0,
                    totalVotes: 0,
                    averageRating: 0,
                    streakDays: 0
                  }
                };

                return {
                  id: reply.id,
                  author: replyAuthor,
                  content: reply.content,
                  votes: reply.votes,
                  createdAt: reply.created_at,
                  replies: []
                };
              })
            );
          }
        }

        return {
          id: comment.id,
          author: commentAuthor,
          content: comment.content,
          votes: comment.votes,
          createdAt: comment.created_at,
          replies: replies
        };
      })
    );

    return {
      id: submission.id,
      title: submission.title,
      description: submission.description,
      code: submission.code,
      language: submission.language,
      author: author,
      bounty: submission.bounty,
      votes: submission.votes,
      status: submission.status as 'open' | 'in_progress' | 'solved' | 'closed',
      difficulty: submission.difficulty as 'easy' | 'medium' | 'hard' | 'nightmare',
      tags: submission.tags || [],
      createdAt: submission.created_at,
      updatedAt: submission.updated_at,
      solutions: solutions,
      comments: comments,
      views: submission.views + 1 // Increment view count for the frontend
    };
  } catch (error) {
    console.error('Error in getCodeSubmissionById:', error);
    throw error;
  }
};

// Update a code submission
export const updateCodeSubmission = async (
  submissionId: string,
  updates: Partial<CodeSubmission>
): Promise<CodeSubmission> => {
  try {
    const now = new Date().toISOString();
    
    // Prepare the update data
    const updateData: any = {
      updated_at: now
    };
    
    // Only include fields that are actually being updated
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.code !== undefined) updateData.code = updates.code;
    if (updates.language !== undefined) updateData.language = updates.language;
    if (updates.bounty !== undefined) updateData.bounty = updates.bounty;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.difficulty !== undefined) updateData.difficulty = updates.difficulty;
    if (updates.tags !== undefined) updateData.tags = updates.tags;
    
    // Perform the update
    const { data, error } = await supabase
      .from('code_submissions')
      .update(updateData)
      .eq('id', submissionId)
      .select()
      .single();

    if (error) {
      console.error('Error updating code submission:', error);
      throw error;
    }

    // For simplicity, we're returning a partial object
    // In a real app, you'd want to fetch the complete updated submission
    return {
      ...updates,
      id: submissionId,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      solutions: updates.solutions || [],
      comments: updates.comments || [],
      views: data.views,
      author: updates.author || {} as User,
    } as CodeSubmission;
  } catch (error) {
    console.error('Error in updateCodeSubmission:', error);
    throw error;
  }
};

// Create a comment
export const createComment = async (
  submissionId: string,
  authorId: string,
  content: string,
  parentId?: string
): Promise<Comment> => {
  try {
    const id = uuidv4();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('comments')
      .insert({
        id,
        submission_id: submissionId,
        author_id: authorId,
        content,
        votes: 0,
        parent_id: parentId || null,
        created_at: now
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating comment:', error);
      throw error;
    }

    // Get author details
    const { data: authorData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authorId)
      .single();

    // Format the comment for return
    return {
      id: data.id,
      author: {
        id: authorData?.id || authorId,
        username: authorData?.username || 'Unknown User',
        email: authorData?.email || '',
        avatar: authorData?.avatar_url || '',
        level: authorData?.level || 1,
        xp: authorData?.xp || 0,
        balance: authorData?.balance || 0,
        totalEarned: authorData?.total_earned || 0,
        rank: authorData?.rank || 'Newbie',
        badges: [],
        joinedAt: authorData?.joined_at || new Date().toISOString(),
        stats: {
          codeSubmissions: 0,
          bountiesHunted: 0,
          successfulFixes: 0,
          totalVotes: 0,
          averageRating: 0,
          streakDays: 0
        }
      },
      content: data.content,
      votes: data.votes,
      createdAt: data.created_at,
      replies: []
    };
  } catch (error) {
    console.error('Error in createComment:', error);
    throw error;
  }
};

// Delete a code submission
export const deleteCodeSubmission = async (submissionId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('code_submissions')
      .delete()
      .eq('id', submissionId);

    if (error) {
      console.error('Error deleting code submission:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in deleteCodeSubmission:', error);
    throw error;
  }
};