// components/QuizCard.js

import React from 'react';
import './QuizCard.css';

function QuizCard({ subject, onClick }) {
  const subjectIcons = {
    Physics: '⚛️',
    Chemistry: '🧪',
    Maths: '📐',
  };

  const subjectColors = {
    Physics: '#3498db',
    Chemistry: '#e74c3c',
    Maths: '#2ecc71',
  };

  return (
    <div 
      className="quiz-card" 
      onClick={onClick}
      style={{ borderColor: subjectColors[subject] }}
    >
      <div className="quiz-card-icon">{subjectIcons[subject]}</div>
      <h3>{subject}</h3>
      <p>10 Questions</p>
      <button 
        className="quiz-card-btn"
        style={{ backgroundColor: subjectColors[subject] }}
      >
        Start Quiz
      </button>
    </div>
  );
}

export default QuizCard;