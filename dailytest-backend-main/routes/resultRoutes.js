// backend/routes/resultRoutes.js
const express = require('express');
const router = express.Router();
const { getDetailedTestResult, getAllTestResults, exportResultsToExcel, exportResultsToPdf } = require('../controllers/resultController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Get detailed test result for a specific attempt (admin and worker can view)
router.get('/detailed/:testAttemptId', protect, getDetailedTestResult);

// Get all test results with filtering options (admin only)
router.get('/all', protect, authorizeRoles('admin'), getAllTestResults);

// Export results to Excel (admin only)
router.get('/export/excel', protect, authorizeRoles('admin'), exportResultsToExcel);

// Export results to PDF (admin only)
router.get('/export/pdf', protect, authorizeRoles('admin'), exportResultsToPdf);

module.exports = router;