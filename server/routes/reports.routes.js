const express = require('express');
const uploadMiddleware = require('../middleware/upload.middleware');
const { validateReport } = require('../middleware/validate.middleware');
const reportsController = require('../controllers/reports.controller');

const router = express.Router();

router.get('/health', reportsController.healthCheck);
router.post('/reports', uploadMiddleware, validateReport, reportsController.createReport);
router.get('/reports', reportsController.getReports);
router.get('/reports/:id', reportsController.getReportById);

module.exports = router;
