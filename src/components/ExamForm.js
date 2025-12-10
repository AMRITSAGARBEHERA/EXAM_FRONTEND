// src/components/ExamForm.jsx
import React, { useState, useEffect } from "react";
import { Modal, Form, Button } from "react-bootstrap";

const ExamForm = ({ show, handleClose, onSubmit, initialData }) => {
  const [exam, setExam] = useState({
    title: "",
    subject: "",
    duration: "",
    totalQuestions: "",
    isFree: true,
  });

  const [validated, setValidated] = useState(false); // ✅ For validation state

  useEffect(() => {
    if (initialData) {
      setExam(initialData);
    } else {
      setExam({
        title: "",
        subject: "",
        duration: "",
        totalQuestions: "",
        isFree: true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setExam({ ...exam, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    // ✅ Trigger browser + custom validation
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    // ✅ All good → Submit data
    onSubmit(exam);
    handleClose();
    setValidated(false);
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{initialData ? "Edit Exam" : "Create New Exam"}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={exam.title}
              onChange={handleChange}
              required
            />
            <Form.Control.Feedback type="invalid">
              Please enter the exam title.
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Subject</Form.Label>
            <Form.Control
              type="text"
              name="subject"
              value={exam.subject}
              onChange={handleChange}
              required
            />
            <Form.Control.Feedback type="invalid">
              Please enter the subject name.
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Duration (minutes)</Form.Label>
            <Form.Control
              type="number"
              name="duration"
              value={exam.duration}
              onChange={handleChange}
              required
              min="1"
            />
            <Form.Control.Feedback type="invalid">
              Duration must be at least 1 minute.
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Total Questions</Form.Label>
            <Form.Control
              type="number"
              name="totalQuestions"
              value={exam.totalQuestions}
              onChange={handleChange}
              required
              min="1"
            />
            <Form.Control.Feedback type="invalid">
              Please specify total number of questions.
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              name="isFree"
              label="Free Exam?"
              checked={exam.isFree}
              onChange={handleChange}
            />
          </Form.Group>

          <Button variant="success" type="submit" className="w-100">
            {initialData ? "Update Exam" : "Create Exam"}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default ExamForm;
