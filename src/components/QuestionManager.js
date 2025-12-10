import React, { useState } from "react";
import Papa from "papaparse";
import { Button, Card, Table, Form, Spinner } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  updateExamQuestions,
} from "../features/dashboard/dashboardThunks";

const QuestionManager = ({ exam }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.dashboard);

  const [demoQuestions, setDemoQuestions] = useState([]);
  const [fullQuestions, setFullQuestions] = useState([]);
  const [activeTab, setActiveTab] = useState("demo");
  const [setSize, setSetSize] = useState(50);
  const [generating, setGenerating] = useState(false);
  const [errors, setErrors] = useState({}); // ❗ Row-by-row validation errors
  const [isCsvUploaded, setIsCsvUploaded] = useState(false); // disable save until CSV loaded

  if (!exam) return <div>Loading exam...</div>;

  // ----------------------------------
  // CSV → Validation Utility
  // ----------------------------------
  const validateQuestions = (data) => {
    let errorObj = {};

    data.forEach((q, index) => {
      let rowErr = {};

      if (!q.questionText?.trim()) rowErr.question = "Question is required";

      const emptyOptions = q.options.filter((o) => !o.text?.trim()).length;
      if (emptyOptions > 0) rowErr.options = "Option text missing";

      const correctIndex = q.options.findIndex((o) => o.isCorrect);
      if (correctIndex === -1) rowErr.correct = "Correct option missing";

      if (Object.keys(rowErr).length > 0) errorObj[index] = rowErr;
    });

    return errorObj;
  };

  // ----------------------------------
  // CSV Upload
  // ----------------------------------
  const handleCSVUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const parsed = result.data.map((row) => ({
          questionText: row.questionText || "",
          options: [
            { text: row.option1 || "", isCorrect: row.correctOption == 1 },
            { text: row.option2 || "", isCorrect: row.correctOption == 2 },
            { text: row.option3 || "", isCorrect: row.correctOption == 3 },
            { text: row.option4 || "", isCorrect: row.correctOption == 4 },
          ],
          explanation: row.explanation || "",
        }));

        const err = validateQuestions(parsed);
        setErrors(err);

        if (type === "demo") setDemoQuestions(parsed);
        else setFullQuestions(parsed);

        setIsCsvUploaded(true);

        toast.success(
          `CSV loaded for ${type} questions (${parsed.length} rows)`
        );
      },
    });
  };

  const questionsToShow =
    activeTab === "demo" ? demoQuestions : fullQuestions;
  const setQuestions =
    activeTab === "demo" ? setDemoQuestions : setFullQuestions;

  // ----------------------------------
  // Inline Edit Handler
  // ----------------------------------
  const updateField = (row, field, value, optionIndex = null) => {
    const newData = [...questionsToShow];

    if (field === "questionText" || field === "explanation") {
      newData[row][field] = value;
    } else if (field === "option") {
      newData[row].options[optionIndex].text = value;
    } else if (field === "correct") {
      newData[row].options.forEach((o, i) => (o.isCorrect = i === value));
    }

    // re-validate row
    const newErrors = validateQuestions(newData);
    setErrors(newErrors);

    setQuestions(newData);
  };

  // ----------------------------------
  // Save
  // ----------------------------------
  const handleSave = async () => {
    if (!isCsvUploaded) return;
    if (Object.keys(errors).length > 0)
      return toast.error("Fix validation errors first!");

    const payload = {
      examId: exam._id,
      ...(activeTab === "demo"
        ? { demoQuestions }
        : { fullQuestions }),
    };

    try {
      const res = await dispatch(updateExamQuestions(payload)).unwrap();
      if (!res.success) return toast.error("Failed to upload!");

      toast.success("Questions saved!");
    } catch (err) {
      toast.error("Server error while saving.");
    }
  };


  const rowHasError = (rowIndex) => !!errors[rowIndex];

  return (
    <Card className="p-3 mt-3 bg-light">
      <div className="d-flex justify-content-between">
        <h6 className="fw-bold text-primary">
          Manage {activeTab === "demo" ? "Demo" : "Full"} Questions
        </h6>

        <div>
          <Button
            size="sm"
            variant={activeTab === "demo" ? "primary" : "outline-primary"}
            onClick={() => setActiveTab("demo")}
            className="me-2"
          >
            Demo
          </Button>

          <Button
            size="sm"
            variant={activeTab === "full" ? "primary" : "outline-primary"}
            onClick={() => setActiveTab("full")}
          >
            Full
          </Button>
        </div>
      </div>

      {/* CSV Upload */}
      <Form.Group className="mb-3 mt-3">
        <Form.Label className="fw-bold">Upload CSV</Form.Label>
        <Form.Control
          type="file"
          accept=".csv"
          onChange={(e) => handleCSVUpload(e, activeTab)}
        />
      </Form.Group>

      {/* Table Preview + Inline Editing */}
      {questionsToShow.length > 0 && (
        <Table bordered hover size="sm" className="bg-white">
          <thead>
            <tr>
              <th>#</th>
              <th>Question</th>
              <th>Option1</th>
              <th>Option2</th>
              <th>Option3</th>
              <th>Option4</th>
              <th>Correct</th>
              <th>Explanation</th>
            </tr>
          </thead>

          <tbody>
            {questionsToShow.map((q, i) => {
              const err = errors[i] || {};

              return (
                <tr
                  key={i}
                  style={{
                    background: rowHasError(i) ? "#ffe0e0" : "white",
                  }}
                >
                  <td>{i + 1}</td>

                  {/* Question */}
                  <td>
                    <Form.Control
                      size="sm"
                      value={q.questionText}
                      isInvalid={!!err.question}
                      onChange={(e) =>
                        updateField(i, "questionText", e.target.value)
                      }
                    />
                  </td>

                  {/* Options */}
                  {q.options.map((opt, optIdx) => (
                    <td key={optIdx}>
                      <Form.Control
                        size="sm"
                        isInvalid={!!err.options}
                        value={opt.text}
                        onChange={(e) =>
                          updateField(i, "option", e.target.value, optIdx)
                        }
                      />
                    </td>
                  ))}

                  {/* Correct Option */}
                  <td>
                    <Form.Select
                      size="sm"
                      isInvalid={!!err.correct}
                      value={q.options.findIndex((o) => o.isCorrect)}
                      onChange={(e) =>
                        updateField(i, "correct", Number(e.target.value))
                      }
                    >
                      <option value={0}>1</option>
                      <option value={1}>2</option>
                      <option value={2}>3</option>
                      <option value={3}>4</option>
                    </Form.Select>
                  </td>

                  {/* Explanation */}
                  <td>
                    <Form.Control
                      size="sm"
                      value={q.explanation}
                      onChange={(e) =>
                        updateField(i, "explanation", e.target.value)
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}

      {/* Bottom Buttons */}
      <div className="d-flex justify-content-between mt-3">

        {activeTab === "full" && (
          <Form.Select
            style={{ width: 130 }}
            value={setSize}
            size="sm"
            onChange={(e) => setSetSize(Number(e.target.value))}
          >
            <option value="25">25 / set</option>
            <option value="50">50 / set</option>
            <option value="100">100 / set</option>
          </Form.Select>
        )}

        <Button
          variant="primary"
          disabled={
            loading ||
            generating ||
            !isCsvUploaded ||
            Object.keys(errors).length > 0
          }
          onClick={handleSave}
        >
          {loading ? (
            <Spinner size="sm" animation="border" />
          ) : Object.keys(errors).length > 0 ? (
            "Fix Errors Before Saving"
          ) : (
            "Upload & Save Questions"
          )}
        </Button>
      </div>
    </Card>
  );
};

export default QuestionManager;
