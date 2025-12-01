import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// Import models
import User from "./models/User.js";
import Question from "./models/Question.js";

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB for seeding");

    // Clear existing data
    await User.deleteMany({});
    await Question.deleteMany({});
    console.log("🧹 Cleared existing data");

    // Hash password before saving admin
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Create admin user
    const adminUser = new User({
      name: "Survey Admin",
      email: "admin@survey.com",
      password: hashedPassword,
      role: "admin",
    });
    await adminUser.save();
    console.log("👤 Created admin user");

    // Create sample questions
    const sampleQuestions = [
      {
        questionText: "How satisfied are you with our service?",
        questionType: "rating",
        createdBy: adminUser._id,
      },
      {
        questionText: "What is your favorite programming language?",
        questionType: "multiple-choice",
        options: ["JavaScript", "Python", "Java", "C++", "Other"],
        createdBy: adminUser._id,
      },
      {
        questionText: "Please describe your experience with our platform.",
        questionType: "text",
        createdBy: adminUser._id,
      },
      {
        questionText: "Which feature do you find most useful?",
        questionType: "multiple-choice",
        options: [
          "User Interface",
          "Performance",
          "Security",
          "Documentation",
          "Support",
        ],
        createdBy: adminUser._id,
      },
      {
        questionText: "How likely are you to recommend us to others?",
        questionType: "rating",
        createdBy: adminUser._id,
      },
      {
        questionText: "What improvements would you suggest?",
        questionType: "text",
        createdBy: adminUser._id,
      },
      {
        questionText: "How often do you use our service?",
        questionType: "multiple-choice",
        options: ["Daily", "Weekly", "Monthly", "Rarely", "First time"],
        createdBy: adminUser._id,
      },
      {
        questionText: "Rate the ease of use of our application.",
        questionType: "rating",
        createdBy: adminUser._id,
      },
    ];

    await Question.insertMany(sampleQuestions);
    console.log("❓ Created sample questions");

    console.log("\n🎉 Seeding completed successfully!");
    console.log("You can now log in using:");
    console.log("👉 Email: admin@survey.com");
    console.log("👉 Password: admin123");

    // Close the connection
    await mongoose.connection.close();
    console.log("🔒 MongoDB connection closed.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error.message);
    process.exit(1);
  }
};

seedData();
