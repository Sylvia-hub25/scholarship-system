import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Transform Your Future with Sponsorship</h1>
          <p>
            Connect with generous sponsors and donors who believe in your potential. 
            Apply for educational sponsorship and take the next step towards your dreams.
          </p>
          <div>
            <Link to="/register" className="btn">Get Started</Link>
            <Link to="/about" className="btn btn-secondary">Learn More</Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container" style={{ padding: '4rem 0' }}>
        <div className="text-center mb-3">
          <h2>Why Choose Our Sponsorship Platform?</h2>
          <p>We connect talented students with generous sponsors worldwide</p>
        </div>
        
        <div className="dashboard-grid">
          <div className="card">
            <h3>🎓 Academic Excellence</h3>
            <p>Showcase your academic achievements and potential to sponsors who value education and talent.</p>
          </div>
          
          <div className="card">
            <h3>🤝 Direct Connection</h3>
            <p>Connect directly with sponsors and donors who are passionate about supporting students.</p>
          </div>
          
          <div className="card">
            <h3>💼 Career Opportunities</h3>
            <p>Access mentorship, internships, and career guidance from our network of sponsors.</p>
          </div>
          
          <div className="card">
            <h3>🌍 Global Network</h3>
            <p>Join a community of students and sponsors from around the world.</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container" style={{ padding: '4rem 0', backgroundColor: '#f8f9fa' }}>
        <div className="text-center mb-3">
          <h2>How It Works</h2>
          <p>Simple steps to get your sponsorship</p>
        </div>
        
        <div className="dashboard-grid">
          <div className="card text-center">
            <h3>1. Register</h3>
            <p>Create your account and complete your profile with personal and academic details.</p>
          </div>
          
          <div className="card text-center">
            <h3>2. Apply</h3>
            <p>Submit your sponsorship application with detailed information about your goals and needs.</p>
          </div>
          
          <div className="card text-center">
            <h3>3. Connect</h3>
            <p>Get matched with sponsors who are interested in supporting students like you.</p>
          </div>
          
          <div className="card text-center">
            <h3>4. Succeed</h3>
            <p>Receive sponsorship and focus on achieving your educational and career goals.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Ready to Start Your Journey?</h2>
        <p className="mb-3">Join thousands of students who have found their sponsors through our platform.</p>
        <Link to="/register" className="btn">Apply for Sponsorship</Link>
      </section>
    </div>
  )
}

export default Home 