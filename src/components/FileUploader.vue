<template>
  <el-card class="uploader-card">
    <div slot="header">
      <span>File Upload</span>
    </div>
    
    <!-- Upload Component -->
    <el-upload
      class="upload-area"
      drag
      :action="apiUrl"
      :auto-upload="false"
      :limit="1"
      :on-exceed="handleExceed"
      :on-change="handleFileChange"
      :before-upload="beforeUpload"
      :file-list="fileList"
      :show-file-list="false"
      accept="image/*"
      ref="uploadRef">
      
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">
        Drop file here or <em>click to upload</em>
      </div>
      <div class="el-upload__tip" slot="tip">
        jpg/png/gif files with a size less than 2MB
      </div>
    </el-upload>

    <!-- Selected File -->
    <div v-if="selectedFile" class="selected-file">
      <h4>Selected File:</h4>
      <div class="file-details">
        <div class="file-icon">
          <i class="el-icon-picture"></i>
        </div>
        <div class="file-info">
          <p><strong>{{ selectedFile.name }}</strong></p>
          <p>{{ formatFileSize(selectedFile.size) }}</p>
          <p v-if="validationErrors.length > 0" class="error-message">
            {{ validationErrors[0] }}
          </p>
        </div>
      </div>
      
      <!-- Upload Button -->
      <div class="upload-button">
        <el-button 
          type="primary" 
          @click="submitUpload"
          :disabled="validationErrors.length > 0 || isUploading"
          :loading="isUploading">
          <i class="el-icon-upload"></i> {{ isUploading ? 'Uploading...' : 'Upload' }}
        </el-button>
        <el-button @click="clearSelection" plain :disabled="isUploading">
          Clear
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<script>
export default {
  name: 'FileUploader',
  props: {
    apiUrl: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      selectedFile: null,
      fileList: [],
      isUploading: false,
      validationErrors: []
    }
  },
  methods: {
    // Handle file selection
    handleFileChange(file, fileList) {
      this.clearValidation()
      
      // Keep only the latest file
      if (fileList.length > 1) {
        fileList.splice(0, fileList.length - 1)
      }
      
      this.selectedFile = file.raw
      this.fileList = fileList
      
      // Validate the file
      this.validateFile(this.selectedFile)
    },
    
    // Validate file
    validateFile(file) {
      const errors = []
      const maxSize = 2 * 1024 * 1024 // 2MB
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg']
      
      // Check file type
      if (!allowedTypes.includes(file.type.toLowerCase())) {
        errors.push('Only JPG, PNG, and GIF images are allowed.')
      }
      
      // Check file size
      if (file.size > maxSize) {
        errors.push(`File size must be less than ${this.formatFileSize(maxSize)}.`)
      }
      
      this.validationErrors = errors
    },
    
    // Before upload validation
    beforeUpload(file) {
      this.validateFile(file)
      return this.validationErrors.length === 0
    },
    
    // Submit upload - FIXED VERSION
    async submitUpload() {
      if (this.validationErrors.length > 0 || !this.selectedFile) {
        return
      }
      
      this.isUploading = true
      this.$emit('upload-progress', 10)
      
      const formData = new FormData()
      formData.append('file', this.selectedFile)
      
      console.log('🚀 Starting upload...', this.selectedFile.name)
      
      try {
        // Use axios with better error handling
        const response = await this.$axios.post(this.apiUrl, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 30000,
          onUploadProgress: (progressEvent) => {
            if (progressEvent.lengthComputable) {
              const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
              this.$emit('upload-progress', progress)
            }
          }
        })
        
        console.log('📦 Raw axios response:', response)
        console.log('📦 Response data:', response.data)
        
        this.$emit('upload-progress', 100)
        
        // Handle the response - FIX FOR STRING/BOOLEAN ISSUE
        const responseData = response.data
        
        if (responseData) {
          // Check if success is boolean true OR string "true"
          const isSuccess = responseData.success === true || responseData.success === "true"
          
          if (isSuccess) {
            console.log('✅ Upload successful (success is true or "true")')
            // Ensure success is boolean true
            const normalizedResponse = {
              ...responseData,
              success: true
            }
            this.$emit('upload-success', normalizedResponse)
          } else {
            console.log('❌ API indicates failure')
            const errorMsg = responseData.message || 'Upload failed'
            this.$emit('upload-error', new Error(errorMsg))
          }
        } else {
          console.error('⚠️ No response data')
          this.$emit('upload-error', new Error('No response from server'))
        }
        
      } catch (error) {
        console.error('🔥 Axios catch error:', error)
        
        // Check if this is actually a successful response with non-200 status
        if (error.response && error.response.data) {
          console.log('📨 Error response data:', error.response.data)
          
          // Maybe the API returned success but with wrong status code
          const errorData = error.response.data
          const isSuccess = errorData.success === true || errorData.success === "true"
          
          if (isSuccess) {
            console.log('✅ Found success in error response!')
            const normalizedResponse = {
              ...errorData,
              success: true
            }
            this.$emit('upload-success', normalizedResponse)
            return // Exit, don't show error
          }
        }
        
        // Handle real errors
        let errorMessage = 'Upload failed'
        
        if (error.response) {
          // Server responded with error
          errorMessage = error.response.data?.message || `Server error: ${error.response.status}`
        } else if (error.request) {
          // No response received
          errorMessage = 'No response from server. Check:'
          errorMessage += '\n1. API server running?'
          errorMessage += '\n2. CORS enabled on server?'
          errorMessage += '\n3. Correct URL?'
        } else {
          // Request setup error
          errorMessage = error.message || 'Request error'
        }
        
        console.log('Emitting error:', errorMessage)
        this.$emit('upload-error', new Error(errorMessage))
        
      } finally {
        this.isUploading = false
        this.$emit('upload-progress', 0)
      }
    },
    
    // Handle file limit exceed
    handleExceed(files, fileList) {
      this.$message.warning('Only one file can be uploaded at a time')
    },
    
    // Clear selection
    clearSelection() {
      this.selectedFile = null
      this.fileList = []
      this.validationErrors = []
      
      if (this.$refs.uploadRef) {
        this.$refs.uploadRef.clearFiles()
      }
    },
    
    // Clear validation
    clearValidation() {
      this.validationErrors = []
    },
    
    // Format file size
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }
  }
}
</script>

<style scoped>
.uploader-card {
  margin-bottom: 20px;
}

.upload-area {
  margin-bottom: 20px;
}

.selected-file {
  padding: 15px;
  background: #fafafa;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}

.selected-file h4 {
  margin-bottom: 10px;
  color: #303133;
}

.file-details {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.file-icon {
  width: 50px;
  height: 50px;
  background: #409eff;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.file-icon i {
  font-size: 24px;
  color: white;
}

.file-info {
  flex: 1;
}

.file-info p {
  margin: 5px 0;
}

.error-message {
  color: #f56c6c;
  font-weight: 500;
}

.upload-button {
  text-align: center;
}
</style>