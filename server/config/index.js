const path = require('path');

const rootDir = path.join(__dirname, '..', '..');

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10 * 1024 * 1024,
  maxFiles: 5,
  uploadDir: process.env.UPLOAD_DIR
    ? path.resolve(rootDir, process.env.UPLOAD_DIR)
    : path.join(rootDir, 'server', 'uploads'),
  dataFile: path.join(rootDir, 'data', 'reports.json'),
  clientDir: path.join(rootDir, 'client'),
  allowedMimeTypes: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'video/mp4',
    'video/webm',
  ],
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};
