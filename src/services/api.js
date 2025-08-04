const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Helper function to format UGX currency
export const formatUGX = (amount) => {
  if (!amount && amount !== 0) return 'UGX 0';
  return `UGX ${Number(amount).toLocaleString()}`;
};

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    console.log('ApiService initialized with baseURL:', this.baseURL);
  }

  // Get auth token from localStorage
  getAuthToken() {
    return localStorage.getItem('authToken');
  }

  // Set auth token
  setAuthToken(token) {
    localStorage.setItem('authToken', token);
  }

  // Remove auth token
  removeAuthToken() {
    localStorage.removeItem('authToken');
  }

  // Make API request with authentication
  async request(endpoint, options = {}) {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Include cookies for session authentication
      ...options,
    };

    try {
      console.log(`=== API REQUEST DEBUG ===`);
      console.log(`Making request to: ${this.baseURL}${endpoint}`);
      console.log(`Request config:`, config);
      console.log(`Request body:`, options.body);
      
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      
      console.log(`Response status: ${response.status}`);
      console.log(`Response headers:`, Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error text:', errorText);
        console.error('Response status:', response.status);
        console.error('Response status text:', response.statusText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Response data:', data);
      return data;
    } catch (error) {
      console.error('=== API REQUEST ERROR ===');
      console.error('Error type:', typeof error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('Full error object:', error);
      throw error;
    }
  }

  // Test endpoint
  async test() {
    return this.request('/test/');
  }

  // Authentication endpoints
  async register(userData) {
    console.log('=== REGISTER METHOD CALLED ===');
    console.log('Registration data:', userData);
    
    try {
      const result = await this.request('/register/', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      console.log('Registration successful:', result);
      return result;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  async login(credentials) {
    console.log('=== LOGIN METHOD CALLED ===');
    console.log('Login credentials:', credentials);
    
    try {
      const response = await this.request('/login/', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      console.log('Login successful:', response);
      return response;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async logout() {
    await this.request('/logout/', {
      method: 'POST',
    });
    this.removeAuthToken();
  }

  // User endpoints
  async getProfile() {
    return this.request('/profile/');
  }

  async updateProfile(profileData) {
    return this.request('/profile/update/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Application endpoints
  async getApplications() {
    console.log('=== GET APPLICATIONS METHOD CALLED ===');
    try {
      const response = await this.request('/applications/');
      console.log('Applications response:', response);
      return response;
    } catch (error) {
      console.error('Error getting applications:', error);
      throw error;
    }
  }

  async createApplication(applicationData) {
    return this.request('/applications/create/', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  }

  async getApplication(id) {
    return this.request(`/applications/${id}/`);
  }

  // Admin endpoints
  async getAdminDashboard() {
    return this.request('/admin/dashboard/');
  }

  async getAllApplications(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `/admin/applications/?${queryString}` : '/admin/applications/';
    return this.request(url);
  }

  async getApplicationDetail(id) {
    return this.request(`/admin/applications/${id}/`);
  }

  async updateApplicationStatus(id, statusData) {
    return this.request(`/admin/applications/${id}/status/`, {
      method: 'PUT',
      body: JSON.stringify(statusData),
    });
  }

  async getAllUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `/admin/users/?${queryString}` : '/admin/users/';
    return this.request(url);
  }

  async adminLogin(credentials) {
    console.log('=== ADMIN LOGIN METHOD CALLED ===');
    console.log('Admin login credentials:', credentials);
    
    try {
      const response = await this.request('/admin/login/', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      console.log('Admin login successful:', response);
      return response;
    } catch (error) {
      console.error('Admin login failed:', error);
      throw error;
    }
  }

  // Contact form submission
  async submitContactForm(contactData) {
    console.log('=== CONTACT FORM SUBMISSION ===');
    console.log('Contact data:', contactData);
    
    try {
      const response = await this.request('/contact/', {
        method: 'POST',
        body: JSON.stringify(contactData),
      });
      console.log('Contact form submitted successfully:', response);
      return response;
    } catch (error) {
      console.error('Contact form submission failed:', error);
      throw error;
    }
  }
}

export default new ApiService(); 