import React from 'react';
import './index.css';
import Courses from './Courses';

function App() {
  return (
    <div className="layout-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">Skillpath</div>
        <div className="nav-links">
          <a href="#" className="nav-login">Log In</a>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero-section">
        <h1 className="hero-title">Accelerate your path.</h1>
        <p className="hero-subtitle">
          Skip the theory. Get straight to the frameworks and strategies used by top creators and professionals to build and monetize their work.
        </p>
        <div className="hero-actions">
          <button className="hero-cta">Explore Courses</button>
        </div>
      </header>
      
      {/* Main Content with its own hierarchy */}
      <main className="main-content">
        <div className="section-header">
          <h2 className="section-title">Featured Courses</h2>
          <p className="section-description">Deep dives into architecture, performance, and scaling.</p>
        </div>
        
        <Courses />
      </main>

      {/* Footer */}
      <footer className="footer-section">
        <div className="footer-copyright">© 2026 Skillpath</div>
        <div className="footer-links">
          <a href="#">About</a>
          <a href="#">Terms</a>
          <a href="#">Privacy</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
