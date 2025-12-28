// routes/exams.js - Exam Routes
// ============================================
const express = require('express');
const Exam = require('../models/Exam');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/exams
// @desc    Create new exam
// @access  Private (Teacher only)
router.post('/', auth, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { title, description, duration, questions } = req.body;

    const exam = new Exam({
      title,
      description,
      duration,
      questions,
      createdBy: req.user._id
    });

    await exam.save();

    res.status(201).json({
      message: 'Exam created successfully',
      exam
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/exams
// @desc    Get all exams
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true })
      .select('-questions.correctAnswer')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ exams });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/exams/:id
// @desc    Get exam by ID with questions
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    // Remove correct answers for students
    if (req.user.role === 'student') {
      exam.questions = exam.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options,
        marks: q.marks
      }));
    }

    res.json({ exam });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/exams/:id/submit
// @desc    Submit exam answers
// @access  Private (Student only)
router.post('/:id/submit', auth, authorize('student'), async (req, res) => {
  try {
    const { answers } = req.body; // { questionId: selectedAnswer }
    
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    // Check if already submitted
    const Result = require('../models/Result');
    const existingResult = await Result.findOne({
      student: req.user._id,
      exam: exam._id
    });

    if (existingResult) {
      return res.status(400).json({ message: 'Exam already submitted' });
    }

    // Calculate score
    let score = 0;
    const resultAnswers = [];

    exam.questions.forEach(question => {
      const selectedAnswer = answers[question._id.toString()];
      const isCorrect = selectedAnswer === question.correctAnswer;
      
      if (isCorrect) {
        score += question.marks;
      }

      resultAnswers.push({
        questionId: question._id,
        selectedAnswer: selectedAnswer !== undefined ? selectedAnswer : -1,
        correctAnswer: question.correctAnswer,
        isCorrect,
        marks: isCorrect ? question.marks : 0
      });
    });

    const percentage = (score / exam.totalMarks) * 100;

    // Save result
    const result = new Result({
      student: req.user._id,
      exam: exam._id,
      answers: resultAnswers,
      score,
      totalMarks: exam.totalMarks,
      percentage
    });

    await result.save();

    res.json({
      message: 'Exam submitted successfully',
      result: {
        score,
        totalMarks: exam.totalMarks,
        percentage: percentage.toFixed(2)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;