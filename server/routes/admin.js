import express from "express";
import Question from "../models/Question.js";
import Response from "../models/Response.js";
import User from "../models/User.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.js";

const router = express.Router();

// Apply authentication and admin authorization to all routes
router.use(authenticate, authorizeAdmin);

// Create new question
router.post("/questions", async (req, res) => {
  try {
    const { questionText, questionType, options, category } = req.body;

    const question = new Question({
      questionText,
      questionType,
      options: questionType === "multiple-choice" ? options : [],
      category: category || "General",
      createdBy: req.user._id,
    });

    await question.save();

    res.status(201).json({
      message: "Question created successfully",
      question,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update question
router.put("/questions/:id", async (req, res) => {
  try {
    const { questionText, questionType, options, category, isActive } =
      req.body;

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    question.questionText = questionText || question.questionText;
    question.questionType = questionType || question.questionType;
    question.options = questionType === "multiple-choice" ? options : [];
    question.category = category || question.category;
    question.isActive = isActive !== undefined ? isActive : question.isActive;

    await question.save();

    res.json({
      message: "Question updated successfully",
      question,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete question
router.delete("/questions/:id", async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    await Question.findByIdAndDelete(req.params.id);

    res.json({
      message: "Question deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all responses (admin view)
router.get("/responses", async (req, res) => {
  try {
    const responses = await Response.find()
      .populate("userId", "name email")
      .sort({ submissionDate: -1 });

    res.json({
      message: "All responses retrieved successfully",
      responses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard statistics
router.get("/stats", async (req, res) => {
  try {
    const totalQuestions = await Question.countDocuments();
    const activeQuestions = await Question.countDocuments({ isActive: true });
    const totalResponses = await Response.countDocuments();
    const totalUsers = await User.countDocuments({ role: "user" });

    // Get recent responses
    const recentResponses = await Response.find()
      .populate("userId", "name email")
      .sort({ submissionDate: -1 })
      .limit(5);

    res.json({
      message: "Dashboard statistics retrieved successfully",
      stats: {
        totalQuestions,
        activeQuestions,
        totalResponses,
        totalUsers,
        recentResponses,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get responses for a specific question
router.get("/questions/:id/responses", async (req, res) => {
  try {
    const questionId = req.params.id;

    const responses = await Response.find({
      "answers.questionId": questionId,
    }).populate("userId", "name email");

    // Extract answers for this specific question
    const questionResponses = responses.map((response) => {
      const answer = response.answers.find(
        (a) => a.questionId.toString() === questionId
      );
      return {
        userId: response.userId,
        answer: answer.answer,
        submissionDate: response.submissionDate,
      };
    });

    res.json({
      message: "Question responses retrieved successfully",
      responses: questionResponses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
