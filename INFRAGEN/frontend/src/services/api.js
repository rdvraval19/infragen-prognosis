import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Parse text description to infrastructure
export const parseInfrastructure = async (description) => {
  try {
    const response = await apiClient.post('/parse', { description });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Parse error:', error);
    return {
      success: false,
      error: error.response?.data?.error || 'Failed to connect to backend'
    };
  }
};

// Update infrastructure from diagram changes
export const updateInfrastructure = async (infrastructure) => {
  try {
    const response = await apiClient.post('/update', { infrastructure });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Update error:', error);
    return {
      success: false,
      error: error.response?.data?.error || 'Failed to update infrastructure'
    };
  }
};

// Get current infrastructure state
export const getCurrentInfrastructure = async () => {
  try {
    const response = await apiClient.get('/current');
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Get current error:', error);
    return {
      success: false,
      error: 'Failed to fetch current infrastructure'
    };
  }
};

export default {
  parseInfrastructure,
  updateInfrastructure,
  getCurrentInfrastructure
};