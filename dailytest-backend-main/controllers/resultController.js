// backend/controllers/resultController.js
const TestAttempt = require('../models/TestAttempt');
const Question = require('../models/Question');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Get detailed test result for a specific attempt
// @route   GET /api/results/detailed/:testAttemptId
// @access  Private (Admin and Worker)
const getDetailedTestResult = async (req, res) => {
  try {
    const { testAttemptId } = req.params;
    
    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(testAttemptId)) {
      return res.status(400).json({ message: 'Invalid Test Attempt ID.' });
    }
    
    // Find the test attempt and populate related data
    const testAttempt = await TestAttempt.findById(testAttemptId)
      .populate('worker', 'name workerId')
      .populate('questions');
      
    if (!testAttempt) {
      return res.status(404).json({ message: 'Test attempt not found.' });
    }
    
    // Check permissions - workers can only view their own results
    if (req.user.role === 'worker' && testAttempt.worker._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only view your own results.' });
    }
    
    // Get detailed question information
    const questionDetails = await Question.find({
      _id: { $in: testAttempt.questions }
    });
    
    const questionMap = new Map(
      questionDetails.map(q => [q._id.toString(), q])
    );
    
    // Enhance answers with question details
    const enhancedAnswers = testAttempt.answers.map(answer => {
      const question = questionMap.get(answer.questionId.toString());
      return {
        ...answer.toObject(),
        questionText: question ? question.questionText : 'Question not found',
        questionType: question ? question.questionType : null,
        correctAnswer: question ? question.correctAnswer : null,
        options: question ? question.options : null,
        // For coding questions, calculate pass rate
        testCasePassRate: answer.questionType === 'code' && answer.testCaseResults.length > 0 ?
          answer.testCaseResults.filter(t => t.passed).length / answer.testCaseResults.length : null
      };
    });
    
    // Calculate section-wise scores
    const sectionScores = {
      mcq: {
        score: testAttempt.answers.filter(a => a.questionType === 'mcq' && a.isCorrect).length,
        total: testAttempt.answers.filter(a => a.questionType === 'mcq').length
      },
      fillInBlank: {
        score: testAttempt.answers.filter(a => a.questionType === 'fill-in-blank' && a.isCorrect).length,
        total: testAttempt.answers.filter(a => a.questionType === 'fill-in-blank').length
      },
      coding: {
        score: testAttempt.answers.filter(a => a.questionType === 'code' && a.isCorrect).length,
        total: testAttempt.answers.filter(a => a.questionType === 'code').length
      }
    };
    
    // Calculate overall percentage
    const percentage = testAttempt.totalQuestions > 0 ? 
      Math.round((testAttempt.score / testAttempt.totalQuestions) * 100) : 0;
    
    // Determine pass/fail status (70% threshold)
    const status = percentage >= 70 ? 'Pass' : 'Fail';
    
    res.status(200).json({
      success: true,
      data: {
        testAttemptId: testAttempt._id,
        worker: {
          name: testAttempt.worker.name,
          workerId: testAttempt.worker.workerId
        },
        topic: testAttempt.topic,
        score: testAttempt.score,
        totalQuestions: testAttempt.totalQuestions,
        sectionScores,
        percentage,
        status,
        createdAt: testAttempt.createdAt,
        answers: enhancedAnswers
      }
    });
  } catch (error) {
    console.error('Error in getDetailedTestResult:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error retrieving test result.',
      error: error.message 
    });
  }
};

// @desc    Get all test results with filtering options
// @route   GET /api/results/all
// @access  Private/Admin
const getAllTestResults = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      workerId,
      topic,
      dateFrom,
      dateTo,
      status // pass/fail filter
    } = req.query;
    
    // Build filter query
    let filter = { status: 'completed' };
    
    if (workerId) {
      filter.worker = workerId;
    }
    
    if (topic) {
      filter.topic = topic;
    }
    
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        filter.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        filter.createdAt.$lte = new Date(dateTo);
      }
    }
    
    // Build sort query
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    
    // Execute query with pagination
    const results = await TestAttempt.find(filter)
      .populate('worker', 'name workerId')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    // Get total count for pagination
    const total = await TestAttempt.countDocuments(filter);
    
    // Enhance results with calculated fields
    const enhancedResults = results.map(attempt => {
      const percentage = attempt.totalQuestions > 0 ? 
        Math.round((attempt.score / attempt.totalQuestions) * 100) : 0;
      
      const attemptStatus = percentage >= 70 ? 'Pass' : 'Fail';
      
      // Apply status filter if provided
      if (status && status.toLowerCase() !== attemptStatus.toLowerCase()) {
        return null; // Will be filtered out
      }
      
      return {
        ...attempt,
        percentage,
        status: attemptStatus,
        workerName: attempt.worker?.name || 'Unknown',
        workerId: attempt.worker?.workerId || 'Unknown'
      };
    }).filter(Boolean); // Remove null entries
    
    res.status(200).json({
      success: true,
      data: enhancedResults,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalResults: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error in getAllTestResults:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error retrieving test results.',
      error: error.message 
    });
  }
};

// @desc    Export results to Excel
// @route   GET /api/results/export/excel
// @access  Private/Admin
const exportResultsToExcel = async (req, res) => {
  try {
    // This would typically use a library like exceljs or xlsx
    // For now, we'll return a JSON response that can be converted to Excel
    
    const { workerId, topic, dateFrom, dateTo } = req.query;
    
    // Build filter query
    let filter = { status: 'completed' };
    
    if (workerId) {
      filter.worker = workerId;
    }
    
    if (topic) {
      filter.topic = topic;
    }
    
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        filter.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        filter.createdAt.$lte = new Date(dateTo);
      }
    }
    
    // Get all results
    const results = await TestAttempt.find(filter)
      .populate('worker', 'name workerId')
      .sort({ createdAt: -1 })
      .lean();
    
    // Format data for Excel export
    const excelData = results.map(attempt => {
      const percentage = attempt.totalQuestions > 0 ? 
        Math.round((attempt.score / attempt.totalQuestions) * 100) : 0;
      
      const status = percentage >= 70 ? 'Pass' : 'Fail';
      
      // Calculate section scores
      const mcqScore = attempt.answers.filter(a => a.questionType === 'mcq' && a.isCorrect).length;
      const mcqTotal = attempt.answers.filter(a => a.questionType === 'mcq').length;
      
      const fillInBlankScore = attempt.answers.filter(a => a.questionType === 'fill-in-blank' && a.isCorrect).length;
      const fillInBlankTotal = attempt.answers.filter(a => a.questionType === 'fill-in-blank').length;
      
      const codingScore = attempt.answers.filter(a => a.questionType === 'code' && a.isCorrect).length;
      const codingTotal = attempt.answers.filter(a => a.questionType === 'code').length;
      
      return {
        'Employee Name': attempt.worker?.name || 'Unknown',
        'Employee ID': attempt.worker?.workerId || 'Unknown',
        'Topic': attempt.topic,
        'Date': attempt.createdAt.toISOString().split('T')[0],
        'Total Score': `${attempt.score}/${attempt.totalQuestions}`,
        'Percentage': `${percentage}%`,
        'Status': status,
        'MCQ Score': `${mcqScore}/${mcqTotal}`,
        'Fill in Blank Score': `${fillInBlankScore}/${fillInBlankTotal}`,
        'Coding Score': `${codingScore}/${codingTotal}`
      };
    });
    
    // Set headers for Excel download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="test-results.xlsx"');
    
    // For now, return JSON (in a real implementation, this would be actual Excel data)
    res.status(200).json({
      success: true,
      message: 'Excel export functionality would be implemented here. Returning JSON data for now.',
      data: excelData
    });
  } catch (error) {
    console.error('Error in exportResultsToExcel:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error exporting results to Excel.',
      error: error.message 
    });
  }
};

// @desc    Export results to PDF
// @route   GET /api/results/export/pdf
// @access  Private/Admin
const exportResultsToPdf = async (req, res) => {
  try {
    // This would typically use a library like pdfkit or puppeteer
    // For now, we'll return a JSON response that can be converted to PDF
    
    const { workerId, topic, dateFrom, dateTo } = req.query;
    
    // Build filter query
    let filter = { status: 'completed' };
    
    if (workerId) {
      filter.worker = workerId;
    }
    
    if (topic) {
      filter.topic = topic;
    }
    
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        filter.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        filter.createdAt.$lte = new Date(dateTo);
      }
    }
    
    // Get all results
    const results = await TestAttempt.find(filter)
      .populate('worker', 'name workerId')
      .sort({ createdAt: -1 })
      .lean();
    
    // Format data for PDF export
    const pdfData = results.map(attempt => {
      const percentage = attempt.totalQuestions > 0 ? 
        Math.round((attempt.score / attempt.totalQuestions) * 100) : 0;
      
      const status = percentage >= 70 ? 'Pass' : 'Fail';
      
      // Calculate section scores
      const mcqScore = attempt.answers.filter(a => a.questionType === 'mcq' && a.isCorrect).length;
      const mcqTotal = attempt.answers.filter(a => a.questionType === 'mcq').length;
      
      const fillInBlankScore = attempt.answers.filter(a => a.questionType === 'fill-in-blank' && a.isCorrect).length;
      const fillInBlankTotal = attempt.answers.filter(a => a.questionType === 'fill-in-blank').length;
      
      const codingScore = attempt.answers.filter(a => a.questionType === 'code' && a.isCorrect).length;
      const codingTotal = attempt.answers.filter(a => a.questionType === 'code').length;
      
      return {
        'Employee Name': attempt.worker?.name || 'Unknown',
        'Employee ID': attempt.worker?.workerId || 'Unknown',
        'Topic': attempt.topic,
        'Date': attempt.createdAt.toISOString().split('T')[0],
        'Total Score': `${attempt.score}/${attempt.totalQuestions}`,
        'Percentage': `${percentage}%`,
        'Status': status,
        'MCQ Score': `${mcqScore}/${mcqTotal}`,
        'Fill in Blank Score': `${fillInBlankScore}/${fillInBlankTotal}`,
        'Coding Score': `${codingScore}/${codingTotal}`
      };
    });
    
    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="test-results.pdf"');
    
    // For now, return JSON (in a real implementation, this would be actual PDF data)
    res.status(200).json({
      success: true,
      message: 'PDF export functionality would be implemented here. Returning JSON data for now.',
      data: pdfData
    });
  } catch (error) {
    console.error('Error in exportResultsToPdf:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error exporting results to PDF.',
      error: error.message 
    });
  }
};

module.exports = {
  getDetailedTestResult,
  getAllTestResults,
  exportResultsToExcel,
  exportResultsToPdf
};