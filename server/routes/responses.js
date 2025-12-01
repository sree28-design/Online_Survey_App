import express from "express";
import Response from "../models/Response.js";
import User from "../models/User.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Submit survey response (root route for frontend compatibility)
router.post("/", authenticate, async (req, res) => {
  try {
    const { answers, completionTime } = req.body;

    // Validate answers
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: "No answers provided" });
    }

    // Create response
    const response = new Response({
      userId: req.user._id,
      answers,
      completionTime: completionTime || 0,
      ipAddress: req.ip,
    });

    await response.save();

    // Update user's surveysCompleted
    await User.findByIdAndUpdate(req.user._id, {
      $push: { surveysCompleted: response._id },
    });

    res.status(201).json({
      message: "Survey response submitted successfully",
      response: {
        id: response._id,
        submissionDate: response.submissionDate,
        completionTime: response.completionTime,
      },
    });
  } catch (error) {
    console.error("Error submitting response:", error);
    res.status(500).json({ message: error.message });
  }
});

// Submit survey response
router.post("/submit", authenticate, async (req, res) => {
  try {
    const { answers, completionTime } = req.body;

    // Validate answers
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: "No answers provided" });
    }

    // Create response
    const response = new Response({
      userId: req.user._id,
      answers,
      completionTime: completionTime || 0,
      ipAddress: req.ip,
    });

    await response.save();

    // Update user's surveysCompleted
    await User.findByIdAndUpdate(req.user._id, {
      $push: { surveysCompleted: response._id },
    });

    res.status(201).json({
      message: "Survey response submitted successfully",
      response: {
        id: response._id,
        submissionDate: response.submissionDate,
        completionTime: response.completionTime,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's responses
router.get("/my-responses", authenticate, async (req, res) => {
  try {
    const responses = await Response.find({ userId: req.user._id }).sort({
      submissionDate: -1,
    });

    res.json({
      message: "User responses retrieved successfully",
      responses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get specific response
router.get("/:id", authenticate, async (req, res) => {
  try {
    const response = await Response.findById(req.params.id).populate(
      "userId",
      "name email"
    );

    if (!response) {
      return res.status(404).json({ message: "Response not found" });
    }

    // Check if user owns this response or is admin
    if (
      response.userId._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({
      message: "Response retrieved successfully",
      response,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
