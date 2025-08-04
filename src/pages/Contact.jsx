import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import apiService from '../services/api'

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    contactType: 'general'
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // Submit contact form to backend
      await apiService.submitContactForm(formData)
      
      setSuccess('Thank you for your message! We will get back to you within 24-48 hours.')
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        contactType: 'general'
      })
    } catch (error) {
      console.error('Contact form error:', error)
      setError('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const faqs = [
    {
      question: "How do I apply for sponsorship?",
      answer: "To apply for sponsorship, you need to create an account, complete your profile, and submit an application through our online form. Make sure to provide all required documents and information."
    },
    {
      question: "What documents do I need to submit?",
      answer: "You'll need to provide academic transcripts, recommendation letters, proof of financial need, and any other documents specified in the application form. All documents should be in PDF format."
    },
    {
      question: "How long does the application process take?",
      answer: "The application review process typically takes 2-4 weeks. You'll receive email notifications about your application status throughout the process."
    },
    {
      question: "Can I apply for multiple sponsorships?",
      answer: "Currently, our system allows one active application per user. When you submit a new application, the previous one will be automatically replaced."
    },
    {
      question: "What happens if my application is approved?",
      answer: "If approved, you'll receive a notification with details about the sponsorship amount, payment schedule, and any additional requirements. Funds are typically disbursed directly to your educational institution."
    },
    {
      question: "How can I track my application status?",
      answer: "You can track your application status by logging into your dashboard. The status will show as 'Pending', 'Under Review', 'Approved', or 'Rejected'."
    }
  ]

  const contactInfo = [
    {
      icon: "📧",
      title: "Email Support",
      details: "support@sponsorshipsystem.com",
      description: "For general inquiries and support"
    },
    {
      icon: "📞",
      title: "Phone Support",
      details: "+256 700 123 456",
      description: "Monday - Friday, 8:00 AM - 5:00 PM EAT"
    },
    {
      icon: "📍",
      title: "Office Address",
      details: "Plot 123, Kampala Road, Kampala, Uganda",
      description: "Main office location"
    },
    {
      icon: "💬",
      title: "Live Chat",
      details: "Available on Dashboard",
      description: "Real-time support during business hours"
    }
  ]

  return (
    <div className="container">
      <div className="contact-header">
        <h1>Contact Us</h1>
        <p>Get in touch with our support team. We're here to help you with your sponsorship journey.</p>
      </div>

      <div className="contact-grid">
        {/* Contact Information */}
        <div className="contact-info-section">
          <h2>Get in Touch</h2>
          <div className="contact-cards">
            {contactInfo.map((info, index) => (
              <div key={index} className="contact-card">
                <div className="contact-icon">{info.icon}</div>
                <h3>{info.title}</h3>
                <p className="contact-details">{info.details}</p>
                <p className="contact-description">{info.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form-section">
          <h2>Send us a Message</h2>
          <div className="card">
            {error && <div className="error">{error}</div>}
            {success && <div className="success">{success}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter your email address"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="subject">Subject *</label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    placeholder="Brief description of your inquiry"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="contactType">Inquiry Type *</label>
                  <select
                    id="contactType"
                    name="contactType"
                    value={formData.contactType}
                    onChange={handleChange}
                    required
                  >
                    <option value="general">General Inquiry</option>
                    <option value="application">Application Support</option>
                    <option value="technical">Technical Support</option>
                    <option value="sponsorship">Sponsorship Information</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="message">Message *</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="6"
                  placeholder="Please provide detailed information about your inquiry..."
                />
              </div>

              <button 
                type="submit" 
                className="btn" 
                style={{ width: '100%' }}
                disabled={loading}
              >
                {loading ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="faq-section">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-grid">
          {faqs.map((faq, index) => (
            <div key={index} className="faq-item">
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="quick-links-section">
        <h2>Quick Links</h2>
        <div className="quick-links-grid">
          <Link to="/" className="quick-link-card">
            <h3>🏠 Home</h3>
            <p>Return to the main page</p>
          </Link>
          
          <Link to="/register" className="quick-link-card">
            <h3>📝 Register</h3>
            <p>Create a new account</p>
          </Link>
          
          <Link to="/login" className="quick-link-card">
            <h3>🔐 Login</h3>
            <p>Access your account</p>
          </Link>
          
          <Link to="/apply" className="quick-link-card">
            <h3>📋 Apply</h3>
            <p>Submit sponsorship application</p>
          </Link>
        </div>
      </div>

      {/* Support Hours */}
      <div className="support-hours">
        <h2>Support Hours</h2>
        <div className="hours-grid">
          <div className="hours-card">
            <h3>📅 Monday - Friday</h3>
            <p>8:00 AM - 5:00 PM EAT</p>
            <p>Full support available</p>
          </div>
          
          <div className="hours-card">
            <h3>📅 Saturday</h3>
            <p>9:00 AM - 2:00 PM EAT</p>
            <p>Limited support</p>
          </div>
          
          <div className="hours-card">
            <h3>📅 Sunday</h3>
            <p>Closed</p>
            <p>Emergency support only</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact 