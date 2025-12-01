import express from "express";
import Question from "../models/Question.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Get 5 random questions for survey
router.get("/random", authenticate, async (req, res) => {
  try {
    // Get 5 random active questions
    const questions = await Question.aggregate([
      { $match: { isActive: true } },
      { $sample: { size: 5 } },
    ]);

    if (questions.length === 0) {
      return res.status(404).json({ message: "No questions available" });
    }

    // Format questions for frontend
    const formattedQuestions = questions.map((q) => ({
      id: q._id,
      questionText: q.questionText,
      questionType: q.questionType,
      options: q.options,
      category: q.category,
    }));

    res.json({
      message: "Random questions retrieved successfully",
      questions: formattedQuestions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all questions (for admin)
router.get("/all", authenticate, async (req, res) => {
  try {
    const questions = await Question.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({
      message: "All questions retrieved successfully",
      questions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single question
router.get("/:id", authenticate, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.json({
      message: "Question retrieved successfully",
      question,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
