import mongoose from "mongoose";

const responseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Question",
          required: true,
        },
        questionText: {
          type: String,
          required: true,
        },
        answer: {
          type: mongoose.Schema.Types.Mixed, // Can be string, number, or array
          required: true,
        },
        answerType: {
          type: String,
          enum: ["multiple-choice", "text", "rating"],
          required: true,
        },
      },
    ],
    submissionDate: {
      type: Date,
      default: Date.now,
    },
    ipAddress: {
      type: String,
    },
    completionTime: {
      type: Number, // in seconds
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
responseSchema.index({ userId: 1, submissionDate: -1 });
responseSchema.index({ "answers.questionId": 1 });

export default mongoose.model("Response", responseSchema);
