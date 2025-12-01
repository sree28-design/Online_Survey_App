import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
  const { isAuthenticated, isAdmin, user } = useAuth();

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Welcome to Online Survey Application</h1>
      
      {!isAuthenticated ? (
        <div>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
            Join our community and participate in surveys or manage them as an admin.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link 
              to="/register" 
              style={{
                background: '#007bff',
                color: 'white',
                padding: '1rem 2rem',
                textDecoration: 'none',
                borderRadius: '5px',
                fontSize: '1.1rem'
              }}
            >
              Get Started - Register
            </Link>
            <Link 
              to="/login" 
              style={{
                background: '#6c757d',
                color: 'white',
                padding: '1rem 2rem',
                textDecoration: 'none',
                borderRadius: '5px',
                fontSize: '1.1rem'
              }}
            >
              Login
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <h2>Welcome back, {user?.name}! 👋</h2>
          
          {isAdmin ? (
            <div>
              <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
                You have admin access. Manage survey questions and view responses.
              </p>
              <Link 
                to="/admin" 
                style={{
                  background: '#dc3545',
                  color: 'white',
                  padding: '1rem 2rem',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  fontSize: '1.1rem'
                }}
              >
                Go to Admin Panel
              </Link>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
                Ready to take a survey? You'll get 5 random questions to answer.
              </p>
              <Link 
                to="/survey" 
                style={{
                  background: '#28a745',
                  color: 'white',
                  padding: '1rem 2rem',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  fontSize: '1.1rem'
                }}
              >
                Start Survey
              </Link>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: '3rem', background: '#f8f9fa', padding: '2rem', borderRadius: '10px' }}>
        <h3>Features</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ padding: '1rem', background: 'white', borderRadius: '5px' }}>
            <h4>📝 For Users</h4>
            <p>Take surveys with 5 random questions and submit your responses</p>
          </div>
          <div style={{ padding: '1rem', background: 'white', borderRadius: '5px' }}>
            <h4>⚙️ For Admins</h4>
            <p>Add, edit, and delete survey questions. View all submitted responses</p>
          </div>
          <div style={{ padding: '1rem', background: 'white', borderRadius: '5px' }}>
            <h4>🔒 Secure</h4>
            <p>User authentication and role-based access control</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;