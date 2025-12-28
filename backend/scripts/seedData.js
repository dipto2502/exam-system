// scripts/seedData.js - Sample Test Data
// ============================================
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Exam = require('../models/Exam');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Exam.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const student = await User.create({
      name: 'John Student',
      email: 'student@exam.com',
      password: 'student123',
      role: 'student'
    });

    const teacher = await User.create({
      name: 'Dr. Jane Teacher',
      email: 'teacher@exam.com',
      password: 'teacher123',
      role: 'teacher'
    });

    console.log('Users created');

    // Create sample exams
    const exam1 = await Exam.create({
      title: 'Database Management Systems - Midterm',
      description: 'Covers SQL, normalization, and transactions',
      duration: 45,
      createdBy: teacher._id,
      questions: [
        {
          question: 'What does ACID stand for in database transactions?',
          options: [
            'Atomicity, Consistency, Isolation, Durability',
            'Access, Control, Integration, Design',
            'Authentication, Configuration, Installation, Development',
            'Algorithm, Code, Implementation, Documentation'
          ],
          correctAnswer: 0,
          marks: 2
        },
        {
          question: 'Which normal form eliminates transitive dependencies?',
          options: ['1NF', '2NF', '3NF', 'BCNF'],
          correctAnswer: 2,
          marks: 2
        },
        {
          question: 'What is the primary key constraint?',
          options: [
            'Ensures unique identification of records',
            'Creates foreign key relationships',
            'Enables data encryption',
            'Allows null values'
          ],
          correctAnswer: 0,
          marks: 1
        }
      ]
    });

    const exam2 = await Exam.create({
      title: 'Data Structures & Algorithms - Quiz 1',
      description: 'Basic concepts of arrays, linked lists, and complexity',
      duration: 30,
      createdBy: teacher._id,
      questions: [
        {
          question: 'What is the time complexity of binary search?',
          options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
          correctAnswer: 1,
          marks: 2
        },
        {
          question: 'Which data structure uses LIFO principle?',
          options: ['Queue', 'Stack', 'Tree', 'Graph'],
          correctAnswer: 1,
          marks: 1
        }
      ]
    });

    console.log('Sample exams created');
    console.log('\nDemo Credentials:');
    console.log('Student - Email: student@exam.com, Password: student123');
    console.log('Teacher - Email: teacher@exam.com, Password: teacher123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();