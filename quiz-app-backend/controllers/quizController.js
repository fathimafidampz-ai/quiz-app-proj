// controllers/quizController.js

const { supabase } = require('../config/supabase');

// Get random questions for a subject
exports.getQuestions = async (req, res) => {
  try {
    const { subject } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    // Get all questions for the subject
    const { data, error } = await supabase
      .from('quiz_questions')
      .select('*')
      .eq('subject', subject);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Shuffle and limit to requested number
    const shuffled = data.sort(() => 0.5 - Math.random());
    const questions = shuffled.slice(0, limit);

    res.status(200).json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Submit quiz and calculate grade
exports.submitQuiz = async (req, res) => {
  try {
    const { subject, answers } = req.body;
    const userId = req.user.id;

    // Get correct answers
    const questionIds = Object.keys(answers);
    const { data: questions, error } = await supabase
      .from('quiz_questions')
      .select('id, correct_answer')
      .in('id', questionIds);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Calculate score
    let score = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct_answer) {
        score++;
      }
    });

    const totalQuestions = questions.length;
    const percentage = (score / totalQuestions) * 100;

    // Determine grade
    let grade;
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';
    else grade = 'F';

    // Save result
    const { data: result, error: resultError } = await supabase
      .from('quiz_results')
      .insert([
        {
          user_id: userId,
          subject: subject,
          score: score,
          total_questions: totalQuestions,
          percentage: percentage.toFixed(2),
          grade: grade,
        },
      ])
      .select()
      .single();

    if (resultError) {
      return res.status(400).json({ error: resultError.message });
    }

    res.status(201).json({
      score,
      totalQuestions,
      percentage: percentage.toFixed(2),
      grade,
      result,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user's quiz history
exports.getQuizHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('quiz_results')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};