// pages/Quiz.js

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizAPI } from '../services/api';
import Navbar from '../components/Navbar';
import './Quiz.css';

function Quiz() {
  const { subject } = useParams();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchQuestions();
  }, [subject]);

  const fetchQuestions = async () => {
    try {
      const response = await quizAPI.getQuestions(subject, 10);
      setQuestions(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching questions:', err);
      alert('Failed to load questions. Please try again.');
      navigate('/dashboard');
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer,
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    const answeredCount = Object.keys(answers).length;
    
    if (answeredCount < questions.length) {
      const confirm = window.confirm(
        `You have answered ${answeredCount} out of ${questions.length} questions. Submit anyway?`
      );
      if (!confirm) return;
    }

    try {
      const response = await quizAPI.submitQuiz(subject, answers);
      setResult(response.data);
      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting quiz:', err);
      alert('Failed to submit quiz. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="quiz">
        <Navbar />
        <div className="quiz-container">
          <p>Loading questions...</p>
        </div>
      </div>
    );
  }

  if (submitted && result) {
    return (
      <div className="quiz">
        <Navbar />
        <div className="quiz-container">
          <div className="result-card">
            <h1>Quiz Complete! 🎉</h1>
            <div className="result-details">
              <div className="result-item">
                <span className="result-label">Subject:</span>
                <span className="result-value">{subject}</span>
              </div>
              <div className="result-item">
                <span className="result-label">Score:</span>
                <span className="result-value">{result.score} / {result.totalQuestions}</span>
              </div>
              <div className="result-item">
                <span className="result-label">Percentage:</span>
                <span className="result-value">{result.percentage}%</span>
              </div>
              <div className="result-item">
                <span className="result-label">Grade:</span>
                <span className={`result-grade grade-${result.grade.replace('+', 'plus')}`}>
                  {result.grade}
                </span>
              </div>
            </div>
            <button 
              className="btn-primary"
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="quiz">
      <Navbar />
      <div className="quiz-container">
        <div className="quiz-header">
          <h1>{subject} Quiz</h1>
          <div className="quiz-progress">
            Question {currentQuestion + 1} of {questions.length}
          </div>
        </div>

        <div className="question-card">
          <h2 className="question-text">{question.question}</h2>
          
          <div className="options">
            {['A', 'B', 'C', 'D'].map((option) => (
              <div
                key={option}
                className={`option ${answers[question.id] === option ? 'selected' : ''}`}
                onClick={() => handleAnswer(question.id, option)}
              >
                <span className="option-label">{option}</span>
                <span className="option-text">{question[`option_${option.toLowerCase()}`]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="quiz-navigation">
          <button
            className="btn-secondary"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            Previous
          </button>
          
          <div className="answered-indicator">
            {Object.keys(answers).length} / {questions.length} answered
          </div>
          
          {currentQuestion === questions.length - 1 ? (
            <button
              className="btn-primary"
              onClick={handleSubmit}
            >
              Submit Quiz
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={handleNext}
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Quiz;