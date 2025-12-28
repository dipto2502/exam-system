//routes/results.js - Results Routes
// ============================================
const express = require('express');
const Result = require('../models/Result');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/results/my-results
// @desc    Get results for logged-in student
// @access  Private (Student only)
router.get('/my-results', auth, authorize('student'), async (req, res) => {
  try {
    const results = await Result.find({ student: req.user._id })
      .populate('exam', 'title description')
      .sort({ submittedAt: -1 });

    res.json({ results });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/results/exam/:examId
// @desc    Get all results for an exam
// @access  Private (Teacher only)
router.get('/exam/:examId', auth, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const results = await Result.find({ exam: req.params.examId })
      .populate('student', 'name email')
      .populate('exam', 'title')
      .sort({ percentage: -1 });

    res.json({ results });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/results/:id
// @desc    Get detailed result by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('student', 'name email')
      .populate('exam');

    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    // Authorization check
    if (req.user.role === 'student' && result.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ result });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;