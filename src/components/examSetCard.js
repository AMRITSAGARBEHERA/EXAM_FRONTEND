import React from "react";
import { Card, Button } from "react-bootstrap";

const ExamSetCard = ({ set, user, navigate }) => {
  const isFreeAttemptUsed = user?.freeAttemptsUsed?.[set._id] >= 1;
  const isSubscribed = user?.activeSubscription?.status === "ACTIVE";

  const handleStartExam = () => {
    // navigate(`/exam/${set._id}`);
    navigate(`/exam/${exam._id}`);

  };

  return (
    <Card className="exam-card shadow-sm">
      <Card.Body>
        <Card.Title>{set.title}</Card.Title>
        <Card.Text>
          <strong>Subject:</strong> {set.subject} <br />
          <strong>Duration:</strong> {set.duration} mins <br />
          <strong>Free Attempts Used:</strong>{" "}
          {user?.freeAttemptsUsed?.[set._id] || 0}/1
        </Card.Text>

        <Button
          variant="success"
          size="sm"
          className="w-100"
          onClick={handleStartExam}
          disabled={!isSubscribed && isFreeAttemptUsed}
        >
          {isSubscribed || !isFreeAttemptUsed ? "Start Exam" : "No Attempts Left"}
        </Button>
      </Card.Body>
    </Card>
  );
};

export default ExamSetCard;
