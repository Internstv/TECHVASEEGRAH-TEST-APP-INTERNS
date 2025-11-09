const mongoose = require('mongoose');
const Question = require('./Question');

describe('Question Model', () => {
  beforeAll(async () => {
    // Connect to a test database
    await mongoose.connect('mongodb://localhost:27017/test-dailytest', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  afterAll(async () => {
    // Clean up and close database connection
    await Question.deleteMany({});
    await mongoose.connection.close();
  });

  it('should create and save a multiple choice question successfully', async () => {
    const questionData = {
      worker: new mongoose.Types.ObjectId(),
      topic: 'JavaScript',
      questionText: 'What is the capital of France?',
      questionType: 'mcq',
      options: ['London', 'Berlin', 'Paris', 'Madrid'],
      correctAnswer: 2, // Paris
      difficulty: 'Medium',
      timeDuration: 15,
      totalTestDuration: 600,
    };

    const validQuestion = new Question(questionData);
    const savedQuestion = await validQuestion.save();

    // Assertions
    expect(savedQuestion._id).toBeDefined();
    expect(savedQuestion.questionType).toBe('mcq');
    expect(savedQuestion.options).toEqual(questionData.options);
    expect(savedQuestion.correctAnswer).toBe(2);
  });

  it('should create and save a fill-in-blank question successfully', async () => {
    const questionData = {
      worker: new mongoose.Types.ObjectId(),
      topic: 'Geography',
      questionText: 'The capital of France is _____.',
      questionType: 'fill-in-blank',
      correctAnswer: 'Paris',
      difficulty: 'Medium',
      timeDuration: 15,
      totalTestDuration: 600,
    };

    const validQuestion = new Question(questionData);
    const savedQuestion = await validQuestion.save();

    // Assertions
    expect(savedQuestion._id).toBeDefined();
    expect(savedQuestion.questionType).toBe('fill-in-blank');
    expect(savedQuestion.correctAnswer).toBe('Paris');
    expect(savedQuestion.options).toBeUndefined();
  });
});