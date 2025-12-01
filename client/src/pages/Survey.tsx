import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

interface Question {
  _id: string;
  text: string;
  type: "multiple-choice" | "text" | "rating";
  options?: string[];
}

interface Answer {
  questionId: string;
  answer: string | number;
}

const Survey: React.FC = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [surveyCompleted, setSurveyCompleted] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get("/api/questions/random");
      const questionsData = response.data.questions || response.data;
      // Map to frontend format
      const formattedQuestions = questionsData.map((q: any) => ({
        _id: q.id || q._id,
        text: q.questionText || q.text,
        type: q.questionType || q.type,
        options: q.options,
      }));
      setQuestions(formattedQuestions);
      // Initialize answers array
      const initialAnswers = formattedQuestions.map((q: any) => ({
        questionId: q._id,
        answer: "",
      }));
      setAnswers(initialAnswers);
    } catch (error) {
      toast.error("Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: string, answer: string | number) => {
    setAnswers((prev) =>
      prev.map((a) => (a.questionId === questionId ? { ...a, answer } : a))
    );
  };

  const handleSubmit = async () => {
    // Check if all questions are answered
    const unanswered = answers.filter((a) => !a.answer);
    if (unanswered.length > 0) {
      toast.error("Please answer all questions before submitting");
      return;
    }

    setSubmitting(true);
    try {
      // Enhance answers with question details
      const enhancedAnswers = answers.map((answer) => {
        const question = questions.find((q) => q._id === answer.questionId);
        return {
          questionId: answer.questionId,
          questionText: question?.text || "",
          answer: answer.answer,
          answerType: question?.type || "text",
        };
      });

      await axios.post("/api/responses", { answers: enhancedAnswers });
      toast.success("Survey submitted successfully!");
      // Show completion screen instead of restarting
      setSurveyCompleted(true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit survey");
    } finally {
      setSubmitting(false);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const startNewSurvey = () => {
    setSurveyCompleted(false);
    setCurrentQuestionIndex(0);
    fetchQuestions();
  };

  const goBack = () => {
    navigate('/');
  };

  const renderQuestion = (question: Question) => {
    const currentAnswer = answers.find((a) => a.questionId === question._id);

    switch (question.type) {
      case "multiple-choice":
        return (
          <div>
            {question.options?.map((option, index) => (
              <div key={index} style={{ marginBottom: "0.5rem" }}>
                <label style={{ display: "flex", alignItems: "center" }}>
                  <input
                    type="radio"
                    name={question._id}
                    value={option}
                    checked={currentAnswer?.answer === option}
                    onChange={(e) =>
                      handleAnswerChange(question._id, e.target.value)
                    }
                    style={{ marginRight: "0.5rem" }}
                  />
                  {option}
                </label>
              </div>
            ))}
          </div>
        );

      case "rating":
        return (
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <label
                key={rating}
                style={{ display: "flex", alignItems: "center" }}
              >
                <input
                  type="radio"
                  name={question._id}
                  value={rating}
                  checked={currentAnswer?.answer === rating}
                  onChange={(e) =>
                    handleAnswerChange(question._id, parseInt(e.target.value))
                  }
                  style={{ marginRight: "0.25rem" }}
                />
                {rating}
              </label>
            ))}
          </div>
        );

      case "text":
        return (
          <textarea
            value={currentAnswer?.answer || ""}
            onChange={(e) => handleAnswerChange(question._id, e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "1px solid #ddd",
              borderRadius: "5px",
              fontSize: "1rem",
              minHeight: "100px",
            }}
            placeholder="Enter your answer here..."
          />
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "80vh",
        }}
      >
        <div>Loading survey...</div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "80vh",
        }}
      >
        <div>No questions available. Please check back later.</div>
      </div>
    );
  }

  // Survey completion screen
  if (surveyCompleted) {
    return (
      <div
        style={{
          maxWidth: "800px",
          margin: "0 auto",
          padding: "2rem",
          minHeight: "80vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "3rem",
            borderRadius: "15px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            textAlign: "center",
            maxWidth: "500px",
            width: "100%",
          }}
        >
          <div
            style={{
              fontSize: "4rem",
              marginBottom: "1rem",
            }}
          >
            🎉
          </div>
          <h2
            style={{
              color: "#28a745",
              marginBottom: "1rem",
            }}
          >
            Survey Completed Successfully!
          </h2>
          <p
            style={{
              fontSize: "1.1rem",
              color: "#6c757d",
              marginBottom: "2rem",
              lineHeight: "1.6",
            }}
          >
            Thank you for participating in our survey. Your responses have been
            recorded and will help us improve our services.
          </p>

          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={startNewSurvey}
              style={{
                padding: "1rem 2rem",
                background: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "1.1rem",
                cursor: "pointer",
                transition: "background-color 0.3s",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = "#0056b3";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = "#007bff";
              }}
            >
              Take Another Survey
            </button>

            <button
              onClick={goBack}
              style={{
                padding: "1rem 2rem",
                background: "#6c757d",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "1.1rem",
                cursor: "pointer",
                transition: "background-color 0.3s",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = "#545b62";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = "#6c757d";
              }}
            >
              Go Back to Home
            </button>
          </div>

          <div
            style={{
              marginTop: "2rem",
              padding: "1rem",
              background: "#f8f9fa",
              borderRadius: "8px",
              fontSize: "0.9rem",
              color: "#495057",
            }}
          >
            <strong>Survey Stats:</strong>
            <br />
            Questions Answered: {questions.length}
            <br />
            Time Spent: Survey completed
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "0 auto",
        padding: "2rem",
        minHeight: "80vh",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "2rem",
          borderRadius: "10px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>
          Survey - Question {currentQuestionIndex + 1} of {questions.length}
        </h2>

        <div style={{ marginBottom: "2rem" }}>
          <div
            style={{
              background: "#f8f9fa",
              borderRadius: "10px",
              padding: "0.5rem",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                background: "#007bff",
                height: "8px",
                borderRadius: "5px",
                width: `${
                  ((currentQuestionIndex + 1) / questions.length) * 100
                }%`,
                transition: "width 0.3s ease",
              }}
            />
          </div>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <h3 style={{ marginBottom: "1rem" }}>{currentQuestion.text}</h3>
          {renderQuestion(currentQuestion)}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <button
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
            style={{
              padding: "0.75rem 1.5rem",
              background: currentQuestionIndex === 0 ? "#6c757d" : "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: currentQuestionIndex === 0 ? "not-allowed" : "pointer",
            }}
          >
            Previous
          </button>

          <div style={{ display: "flex", gap: "1rem" }}>
            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={nextQuestion}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: submitting ? "#6c757d" : "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: submitting ? "not-allowed" : "pointer",
                }}
              >
                {submitting ? "Submitting..." : "Submit Survey"}
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            marginTop: "2rem",
            textAlign: "center",
            fontSize: "0.9rem",
            color: "#6c757d",
          }}
        >
          All questions must be answered before submission
        </div>
      </div>
    </div>
  );
};

export default Survey;
