import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

interface Question {
  _id: string;
  text: string;
  type: "multiple-choice" | "text" | "rating";
  options?: string[];
  createdAt: string;
}

interface Response {
  _id: string;
  user: {
    name: string;
    email: string;
  };
  answers: Array<{
    questionId: string;
    answer: string | number;
  }>;
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"questions" | "responses">(
    "questions"
  );
  const [questions, setQuestions] = useState<Question[]>([]);
  const [responses, setResponses] = useState<Response[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const [questionForm, setQuestionForm] = useState({
    text: "",
    type: "multiple-choice" as "multiple-choice" | "text" | "rating",
    options: ["", ""],
  });

  useEffect(() => {
    if (activeTab === "questions") {
      fetchQuestions();
    } else {
      fetchResponses();
    }
  }, [activeTab]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/questions/all");
      const questionsData = response.data.questions || response.data;
      // Map to frontend format
      const formattedQuestions = questionsData.map((q: any) => ({
        _id: q._id,
        text: q.questionText || q.text,
        type: q.questionType || q.type,
        options: q.options,
        createdAt: q.createdAt,
      }));
      setQuestions(formattedQuestions);
    } catch (error) {
      toast.error("Failed to fetch questions");
    } finally {
      setLoading(false);
    }
  };

  const fetchResponses = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/admin/responses");
      const responsesData = response.data.responses || response.data;
      // Map to frontend format
      const formattedResponses = (Array.isArray(responsesData) ? responsesData : []).map((r: any) => ({
        _id: r._id,
        user: r.userId && typeof r.userId === 'object' ? r.userId : { name: 'Unknown User', email: 'N/A' },
        answers: r.answers || [],
        createdAt: r.submissionDate || r.createdAt || new Date().toISOString()
      }));
      setResponses(formattedResponses);
    } catch (error) {
      toast.error("Failed to fetch responses");
      setResponses([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = async () => {
    try {
      const questionData = {
        questionText: questionForm.text,
        questionType: questionForm.type,
        options:
          questionForm.type === "multiple-choice"
            ? questionForm.options.filter((opt) => opt.trim())
            : undefined,
      };

      await axios.post("/api/admin/questions", questionData);
      toast.success("Question added successfully");
      setShowAddForm(false);
      setQuestionForm({ text: "", type: "multiple-choice", options: ["", ""] });
      fetchQuestions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add question");
    }
  };

  const handleUpdateQuestion = async () => {
    if (!editingQuestion) return;

    try {
      const questionData = {
        questionText: questionForm.text,
        questionType: questionForm.type,
        options:
          questionForm.type === "multiple-choice"
            ? questionForm.options.filter((opt) => opt.trim())
            : undefined,
      };

      await axios.put(
        `/api/admin/questions/${editingQuestion._id}`,
        questionData
      );
      toast.success("Question updated successfully");
      setEditingQuestion(null);
      setQuestionForm({ text: "", type: "multiple-choice", options: ["", ""] });
      fetchQuestions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update question");
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this question?"))
      return;

    try {
      await axios.delete(`/api/admin/questions/${id}`);
      toast.success("Question deleted successfully");
      fetchQuestions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete question");
    }
  };

  const startEdit = (question: Question) => {
    setEditingQuestion(question);
    setQuestionForm({
      text: question.text,
      type: question.type,
      options: question.options || ["", ""],
    });
    setShowAddForm(true);
  };

  const cancelEdit = () => {
    setEditingQuestion(null);
    setShowAddForm(false);
    setQuestionForm({ text: "", type: "multiple-choice", options: ["", ""] });
  };

  const addOption = () => {
    setQuestionForm({
      ...questionForm,
      options: [...questionForm.options, ""],
    });
  };

  const removeOption = (index: number) => {
    setQuestionForm({
      ...questionForm,
      options: questionForm.options.filter((_, i) => i !== index),
    });
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...questionForm.options];
    newOptions[index] = value;
    setQuestionForm({
      ...questionForm,
      options: newOptions,
    });
  };

  const renderQuestionForm = () => (
    <div
      style={{
        background: "white",
        padding: "2rem",
        borderRadius: "10px",
        boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        marginBottom: "2rem",
      }}
    >
      <h3>{editingQuestion ? "Edit Question" : "Add New Question"}</h3>

      <div style={{ marginBottom: "1rem" }}>
        <label style={{ display: "block", marginBottom: "0.5rem" }}>
          Question Text:
        </label>
        <textarea
          value={questionForm.text}
          onChange={(e) =>
            setQuestionForm({ ...questionForm, text: e.target.value })
          }
          style={{
            width: "100%",
            padding: "0.75rem",
            border: "1px solid #ddd",
            borderRadius: "5px",
            minHeight: "80px",
          }}
        />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label style={{ display: "block", marginBottom: "0.5rem" }}>
          Question Type:
        </label>
        <select
          value={questionForm.type}
          onChange={(e) =>
            setQuestionForm({
              ...questionForm,
              type: e.target.value as "multiple-choice" | "text" | "rating",
            })
          }
          style={{
            padding: "0.75rem",
            border: "1px solid #ddd",
            borderRadius: "5px",
          }}
        >
          <option value="multiple-choice">Multiple Choice</option>
          <option value="text">Text</option>
          <option value="rating">Rating (1-5)</option>
        </select>
      </div>

      {questionForm.type === "multiple-choice" && (
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem" }}>
            Options:
          </label>
          {questionForm.options.map((option, index) => (
            <div
              key={index}
              style={{ display: "flex", marginBottom: "0.5rem" }}
            >
              <input
                type="text"
                value={option}
                onChange={(e) => updateOption(index, e.target.value)}
                style={{
                  flex: 1,
                  padding: "0.5rem",
                  border: "1px solid #ddd",
                  borderRadius: "5px",
                  marginRight: "0.5rem",
                }}
                placeholder={`Option ${index + 1}`}
              />
              <button
                onClick={() => removeOption(index)}
                disabled={questionForm.options.length <= 2}
                style={{
                  padding: "0.5rem",
                  background: "#dc3545",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor:
                    questionForm.options.length <= 2
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={addOption}
            style={{
              padding: "0.5rem 1rem",
              background: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Add Option
          </button>
        </div>
      )}

      <div style={{ display: "flex", gap: "1rem" }}>
        <button
          onClick={editingQuestion ? handleUpdateQuestion : handleAddQuestion}
          style={{
            padding: "0.75rem 1.5rem",
            background: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          {editingQuestion ? "Update Question" : "Add Question"}
        </button>
        <button
          onClick={cancelEdit}
          style={{
            padding: "0.75rem 1.5rem",
            background: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
      <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>
        Admin Dashboard
      </h2>

      <div style={{ marginBottom: "2rem" }}>
        <button
          onClick={() => setActiveTab("questions")}
          style={{
            padding: "1rem 2rem",
            background: activeTab === "questions" ? "#007bff" : "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "5px 0 0 5px",
            cursor: "pointer",
          }}
        >
          Manage Questions
        </button>
        <button
          onClick={() => setActiveTab("responses")}
          style={{
            padding: "1rem 2rem",
            background: activeTab === "responses" ? "#007bff" : "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "0 5px 5px 0",
            cursor: "pointer",
          }}
        >
          View Responses
        </button>
      </div>

      {activeTab === "questions" && (
        <div>
          {!showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              style={{
                padding: "1rem 2rem",
                background: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                marginBottom: "2rem",
              }}
            >
              Add New Question
            </button>
          )}

          {showAddForm && renderQuestionForm()}

          {loading ? (
            <div>Loading...</div>
          ) : (
            <div>
              {questions.map((question) => (
                <div
                  key={question._id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "10px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <h4>{question.text}</h4>
                      <p style={{ color: "#6c757d", margin: "0.5rem 0" }}>
                        Type: {question.type}
                      </p>
                      {question.options && (
                        <div>
                          <strong>Options:</strong>
                          <ul style={{ margin: "0.5rem 0" }}>
                            {question.options.map((option, index) => (
                              <li key={index}>{option}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <small style={{ color: "#6c757d" }}>
                        Created:{" "}
                        {new Date(question.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        onClick={() => startEdit(question)}
                        style={{
                          padding: "0.5rem 1rem",
                          background: "#ffc107",
                          color: "black",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(question._id)}
                        style={{
                          padding: "0.5rem 1rem",
                          background: "#dc3545",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {questions.length === 0 && (
                <div
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    color: "#6c757d",
                  }}
                >
                  No questions found. Add your first question!
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "responses" && (
        <div>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div>
              {Array.isArray(responses) && responses.map((response) => (
                <div
                  key={response._id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "10px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    marginBottom: "1rem",
                  }}
                >
                  <div style={{ marginBottom: "1rem" }}>
                    <h4>Response from: {response.user?.name || 'Unknown User'}</h4>
                    <p style={{ color: "#6c757d", margin: "0.5rem 0" }}>
                      Email: {response.user?.email || 'N/A'}
                    </p>
                    <small style={{ color: "#6c757d" }}>
                      Submitted:{" "}
                      {new Date(response.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                  <div>
                    <h5>Answers:</h5>
                    {(response.answers || []).map((answer, index) => {
                      const question = questions.find(
                        (q) => q._id === answer?.questionId
                      );
                      return (
                        <div key={index} style={{ marginBottom: "0.5rem" }}>
                          <strong>Q:</strong>{" "}
                          {question?.text || "Question not found"}
                          <br />
                          <strong>A:</strong> {answer?.answer || 'No answer'}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {Array.isArray(responses) && responses.length === 0 && (
                <div
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    color: "#6c757d",
                  }}
                >
                  No responses found yet.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
