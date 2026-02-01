<template>
  <div id="app" class="app-container">
    <!-- Header -->
    <div class="header">
      <h1>🔗 Azure File Upload Tester</h1>
      <p>Test file uploads to your Azure Blob Storage API</p>
    </div>

    <!-- API Endpoint Info -->
    <el-card class="api-info-card">
      <div class="api-info">
        <h3>API Information</h3>
        <p><strong>Endpoint:</strong> {{ apiUrl }}</p>
        <p><strong>Method:</strong> POST</p>
        <p><strong>Max File Size:</strong> 2MB</p>
        <p><strong>Allowed Types:</strong> JPG, PNG, GIF</p>
      </div>
    </el-card>

    <!-- File Uploader -->
    <FileUploader 
      :api-url="apiUrl"
      @upload-success="handleUploadSuccess"
      @upload-error="handleUploadError"
      @upload-progress="handleUploadProgress">
    </FileUploader>

    <!-- Upload Progress -->
    <div v-if="uploadProgress > 0 && uploadProgress < 100" class="upload-stats">
      <el-progress :percentage="uploadProgress" :stroke-width="8"></el-progress>
      <p>Uploading: {{ uploadProgress }}%</p>
    </div>

    <!-- API Response -->
    <div v-if="apiResponse" class="response-display">
      <h3>API Response:</h3>
      <pre :class="apiResponse.success ? 'success' : 'error'">
{{ formattedResponse }}</pre>
      
      <!-- Uploaded Image -->
      <div v-if="apiResponse.success && apiResponse.url" class="uploaded-image">
        <h4>📸 Uploaded Image:</h4>
        <img :src="apiResponse.url" :alt="apiResponse.fileName" class="preview-image">
        <p><strong>URL:</strong> 
          <a :href="apiResponse.url" target="_blank" class="image-link">
            {{ apiResponse.url }}
          </a>
        </p>
        <p><strong>File Name:</strong> {{ apiResponse.fileName }}</p>
        <p><strong>Size:</strong> {{ formatFileSize(apiResponse.fileSize) }}</p>
      </div>
    </div>

    <!-- cURL Command -->
    <el-card v-if="apiResponse && apiResponse.success" class="curl-card">
      <div slot="header">cURL Command</div>
      <pre class="curl-command">curl --location "{{ apiUrl }}" --form "file=@\"C:\path\to\your\image.jpg\""</pre>
      <el-button @click="copyCurlCommand" type="primary" size="small">
        Copy to Clipboard
      </el-button>
    </el-card>

    <!-- Test Buttons -->
    <div class="test-buttons">
      <el-button @click="clearAll" type="info" plain>
        Clear All
      </el-button>
    </div>
  </div>
</template>

<script>
import FileUploader from './components/FileUploader.vue'

export default {
  name: 'App',
  components: {
    FileUploader
  },
  data() {
    return {
      apiUrl: 'https://localhost:7195/api/files/upload',
      apiResponse: null,
      uploadProgress: 0
    }
  },
  computed: {
    formattedResponse() {
      return JSON.stringify(this.apiResponse, null, 2)
    }
  },
  methods: {
    handleUploadSuccess(response) {
      this.apiResponse = response
      this.uploadProgress = 100
      this.$message({
        message: 'File uploaded successfully!',
        type: 'success',
        duration: 3000
      })
    },
    
    handleUploadError(error) {
      this.apiResponse = {
        success: false,
        message: error.message || 'Upload failed',
        timestamp: new Date().toISOString()
      }
      this.$message({
        message: error.message || 'Upload failed',
        type: 'error',
        duration: 3000
      })
    },
    
    handleUploadProgress(progress) {
      this.uploadProgress = progress
    },
    
    clearAll() {
      this.apiResponse = null
      this.uploadProgress = 0
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    
    async copyCurlCommand() {
      const command = `curl --location "${this.apiUrl}" --form "file=@\\"C:\\path\\to\\your\\image.jpg\\""`
      try {
        await navigator.clipboard.writeText(command)
        this.$message.success('cURL command copied to clipboard!')
      } catch (err) {
        this.$message.error('Failed to copy to clipboard')
      }
    }
  }
}
</script>

<style scoped>
.app-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  color: #303133;
  margin-bottom: 10px;
}

.header p {
  color: #606266;
}

.api-info-card {
  margin-bottom: 20px;
}

.api-info {
  padding: 10px;
}

.api-info h3 {
  margin-bottom: 15px;
  color: #409eff;
}

.api-info p {
  margin: 8px 0;
  font-size: 14px;
}

.upload-stats {
  margin: 20px 0;
  padding: 15px;
  background: #f0f9ff;
  border-radius: 4px;
  border-left: 4px solid #409eff;
}

.response-display {
  margin-top: 30px;
  padding: 20px;
  background: #fafafa;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}

.response-display h3 {
  margin-bottom: 15px;
  color: #303133;
}

.response-display pre {
  padding: 15px;
  background: #2c3e50;
  color: #ecf0f1;
  border-radius: 4px;
  overflow-x: auto;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.response-display pre.success {
  border-left: 4px solid #67c23a;
}

.response-display pre.error {
  border-left: 4px solid #f56c6c;
}

.uploaded-image {
  margin-top: 20px;
  padding: 15px;
  background: white;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.preview-image {
  max-width: 100%;
  max-height: 300px;
  border-radius: 4px;
  margin: 10px 0;
  display: block;
}

.image-link {
  word-break: break-all;
  color: #409eff;
  text-decoration: none;
}

.image-link:hover {
  text-decoration: underline;
}

.curl-card {
  margin-top: 20px;
}

.curl-command {
  background: #2c3e50;
  color: white;
  padding: 10px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  margin-bottom: 15px;
  overflow-x: auto;
}

.test-buttons {
  margin-top: 20px;
  text-align: center;
}
</style>