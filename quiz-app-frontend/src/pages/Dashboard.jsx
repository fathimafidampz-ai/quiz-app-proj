// pages/Dashboard.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { quizAPI } from '../services/api';
import Navbar from '../components/Navbar';
import QuizCard from '../components/QuizCard';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();
  const [quizHistory, setQuizHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuizHistory();
  }, []);

  const fetchQuizHistory = async () => {
    try {
      const response = await quizAPI.getHistory();
      setQuizHistory(response.data);
    } catch (err) {
      console.error('Error fetching quiz history:', err);
    } finally {
      setLoading(false);
    }
  };

  const subjects = ['Physics', 'Chemistry', 'Maths'];

  return (
    <div className="dashboard">
      <Navbar />
      
      <div className="dashboard-content">
        <div className="welcome-section">
          <h1>Welcome back, {user?.email?.split('@')[0]}!</h1>
          <p>Choose a subject to start your quiz</p>
        </div>

        <div className="quiz-subjects">
          {subjects.map((subject) => (
            <QuizCard
              key={subject}
              subject={subject}
              onClick={() => navigate(`/quiz/${subject}`)}
            />
          ))}
        </div>

        <div className="history-section">
          <h2>Your Quiz History</h2>
          
          {loading ? (
            <p>Loading history...</p>
          ) : quizHistory.length === 0 ? (
            <p className="no-history">No quiz attempts yet. Start your first quiz above!</p>
          ) : (
            <div className="history-table">
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {quizHistory.map((result) => (
                    <tr key={result.id}>
                      <td>{result.subject}</td>
                      <td>{result.score}/{result.total_questions}</td>
                      <td>{result.percentage}%</td>
                      <td>
                        <span className={`grade grade-${result.grade.replace('+', 'plus')}`}>
                          {result.grade}
                        </span>
                      </td>
                      <td>{new Date(result.completed_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;