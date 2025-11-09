// Script to view all questions in the database, including fill-in-blank questions
const mongoose = require('mongoose');
const Question = require('./models/Question');
const User = require('./models/User');
require('dotenv').config();

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dailytest', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function viewAllQuestions() {
  try {
    console.log('🔍 Retrieving all questions from the database...\n');
    
    // Get all questions, sorted by creation date
    const questions = await Question.find().sort({ createdAt: -1 }).populate('worker', 'name');
    
    if (questions.length === 0) {
      console.log('❌ No questions found in the database.');
      return;
    }
    
    console.log(`📋 Found ${questions.length} questions in the database:\n`);
    
    // Group questions by type
    const mcqQuestions = questions.filter(q => q.questionType === 'mcq');
    const fillInBlankQuestions = questions.filter(q => q.questionType === 'fill-in-blank');
    
    console.log(`📊 Question Type Summary:`);
    console.log(`   - Multiple Choice Questions: ${mcqQuestions.length}`);
    console.log(`   - Fill-in-Blank Questions: ${fillInBlankQuestions.length}\n`);
    
    // Display fill-in-blank questions
    if (fillInBlankQuestions.length > 0) {
      console.log('✏️  Fill-in-Blank Questions:');
      console.log('==========================');
      fillInBlankQuestions.forEach((q, index) => {
        console.log(`${index + 1}. [${q.topic}] ${q.questionText}`);
        console.log(`   Answer: ${q.correctAnswer}`);
        console.log(`   Difficulty: ${q.difficulty}`);
        console.log(`   Assigned to: ${q.worker ? q.worker.name : 'Unknown'}`);
        console.log(`   Created: ${q.createdAt.toLocaleString()}`);
        console.log('');
      });
    }
    
    // Display MCQ questions
    if (mcqQuestions.length > 0) {
      console.log('🔢 Multiple Choice Questions:');
      console.log('==========================');
      mcqQuestions.forEach((q, index) => {
        console.log(`${index + 1}. [${q.topic}] ${q.questionText}`);
        if (q.options && q.options.length > 0) {
          console.log(`   Options: ${q.options.map((opt, i) => `${i}: ${opt}`).join(', ')}`);
          console.log(`   Correct Answer: ${q.options[q.correctAnswer]} (Index: ${q.correctAnswer})`);
        }
        console.log(`   Difficulty: ${q.difficulty}`);
        console.log(`   Assigned to: ${q.worker ? q.worker.name : 'Unknown'}`);
        console.log(`   Created: ${q.createdAt.toLocaleString()}`);
        console.log('');
      });
    }
    
    // Show some statistics
    console.log('📈 Statistics:');
    console.log('=============');
    
    // Questions by topic
    const topics = [...new Set(questions.map(q => q.topic))];
    console.log(`Topics covered: ${topics.join(', ')}`);
    
    // Questions by difficulty
    const difficulties = questions.reduce((acc, q) => {
      acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
      return acc;
    }, {});
    console.log('Difficulty distribution:', difficulties);
    
    console.log('\n✅ Successfully retrieved and displayed all questions!');
    
  } catch (error) {
    console.error('❌ Error retrieving questions:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔒 Database connection closed.');
  }
}

// Run the script
viewAllQuestions();