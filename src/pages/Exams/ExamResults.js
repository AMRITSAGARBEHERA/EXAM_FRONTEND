import React, { useEffect, useState } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  ProgressBar,
  Button,
  Spinner,
} from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { fetchExamResult } from "../../features/exam/examSlice";

const ExamResult = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const { result, loading } = useSelector((state) => state.exam);

  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (id) dispatch(fetchExamResult(id));
  }, [id, dispatch]);

  if (loading || !result)
    return (
      <p className="text-center mt-5">
        <Spinner animation="border" /> Loading result...
      </p>
    );

  const { correctCount, attempted, percentage } = result;

  return (
    <Container className="mt-4">
      <Card className="p-4 shadow-sm">
        <h3 className="text-center text-primary mb-4">Exam Submitted Successfully</h3>

        {/* Summary Cards */}
        <Row className="mb-4">
          <Col md={3}>
            <Card className="p-3 text-center shadow-sm">
              <h6>Total Questions</h6>
              <p className="fw-bold fs-3">{result.selectedQuestionCount}</p>
            </Card>
          </Col>

          <Col md={3}>
            <Card className="p-3 text-center shadow-sm">
              <h6>Attempted</h6>
              <p className="fw-bold fs-3">{attempted}</p>
            </Card>
          </Col>

          <Col md={3}>
            <Card className="p-3 text-center shadow-sm">
              <h6>Correct Answers</h6>
              <p className="fw-bold fs-3 text-success">{correctCount}</p>
            </Card>
          </Col>

          <Col md={3}>
            <Card className="p-3 text-center shadow-sm">
              <h6>Score (%)</h6>
              <p className="fw-bold fs-3">{percentage}%</p>
            </Card>
          </Col>
        </Row>

        {/* Progress Bar */}
        <ProgressBar now={percentage} label={`${percentage}%`} className="mb-4" />

        {/* Feedback Section */}
        <Card className="p-4 shadow-sm text-center mt-4">
          <h5 className="mb-3">How was your exam experience?</h5>

          <div style={{ fontSize: "2rem", display: "flex", gap: "20px", justifyContent: "center" }}>
            {[
              { emoji: "👍", value: "love" },
              { emoji: "🙂", value: "good" },
              { emoji: "😐", value: "okay" },
              { emoji: "😕", value: "confusing" },
              { emoji: "👎", value: "bad" },
            ].map((item, idx) => (
              <span
                key={idx}
                style={{
                  cursor: "pointer",
                  opacity: feedback === item.value ? 1 : 0.5,
                  transition: "0.2s",
                }}
                onClick={() => setFeedback(item.value)}
              >
                {item.emoji}
              </span>
            ))}
          </div>

          {feedback && (
            <p className="mt-3 text-success fw-bold">
              Thanks for your feedback!
            </p>
          )}
        </Card>

        {/* Back Button */}
        <div className="text-center mt-4">
          <Button variant="primary" onClick={() => navigate("/candidate/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </Card>
    </Container>
  );
};

export default ExamResult;
