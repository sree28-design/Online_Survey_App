import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Response from './models/Response.js';
import User from './models/User.js';
import Question from './models/Question.js';

dotenv.config();

const createTestResponse = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB for test data');

    // Find admin user and questions
    const adminUser = await User.findOne({ email: 'admin@survey.com' });
    const questions = await Question.find().limit(3);

    if (!adminUser || questions.length === 0) {
      console.log('❌ Admin user or questions not found. Run seed script first.');
      process.exit(1);
    }

    // Create a test user
    const testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });
    await testUser.save();

    // Create test response
    const testResponse = new Response({
      userId: testUser._id,
      answers: questions.map((q, index) => ({
        questionId: q._id,
        questionText: q.questionText,
        answer: index === 0 ? 'JavaScript' : index === 1 ? 5 : 'This is a test answer',
        answerType: q.questionType
      })),
      submissionDate: new Date(),
      completionTime: 120
    });

    await testResponse.save();
    console.log('✅ Test response created successfully');

    // Create another test response
    const testResponse2 = new Response({
      userId: adminUser._id,
      answers: questions.map((q, index) => ({
        questionId: q._id,
        questionText: q.questionText,
        answer: index === 0 ? 'Python' : index === 1 ? 4 : 'Another test response',
        answerType: q.questionType
      })),
      submissionDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      completionTime: 95
    });

    await testResponse2.save();
    console.log('✅ Second test response created successfully');

    console.log('🎉 Test data creation completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test data:', error);
    process.exit(1);
  }
};

createTestResponse();