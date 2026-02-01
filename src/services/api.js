// Simple API service for file uploads
const API_SERVICE = {
  // Upload file to API
  async uploadFile(file, apiUrl, onProgress) {
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const response = await axios({
        method: 'post',
        url: apiUrl,
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: onProgress
      })
      
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },
  
  // Handle API errors
  handleError(error) {
    if (error.response) {
      // Server responded with error
      return {
        success: false,
        message: error.response.data?.message || 'Server error',
        status: error.response.status
      }
    } else if (error.request) {
      // No response received
      return {
        success: false,
        message: 'Network error. Please check your connection.',
        status: 0
      }
    } else {
      // Request setup error
      return {
        success: false,
        message: error.message || 'Request error',
        status: -1
      }
    }
  },
  
  // Test API endpoint
  async testConnection(apiUrl) {
    try {
      const response = await axios.get(apiUrl.replace('/upload', '/health'))
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        message: 'API endpoint not reachable'
      }
    }
  }
}

export default API_SERVICE