import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Card,
  Button,
  Spinner,
  ProgressBar,
  Alert,
  Modal,
  Row,
  Col,
} from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchExamById, submitExam } from "../../features/exam/examSlice";
import "./ExamInterface.css"; // External CSS file

const MAX_WARNINGS = 3;

const ExamInterface = () => {
  const { id, mode: routeMode } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { exam, loading, error } = useSelector((state) => state.exam);
  console.log("Exam data:", exam);
  const user = useSelector((state) => state.auth.user);

  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [feedback, setFeedback] = useState({});
  const [timerRunning, setTimerRunning] = useState(false);
  const [showStartModal, setShowStartModal] = useState(true);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [mode, setMode] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [perQuestionTimeLeft, setPerQuestionTimeLeft] = useState({});
  const [desiredCount, setDesiredCount] = useState("");
  const [realAnswer, setRealAnswer] = useState([]);

  const timerRef = useRef(null);
  const hasFullAccess = user?.subscriptionType === "premium";

  useEffect(() => {
    if (id) {
      const selectedMode = routeMode || "STUDY";
      dispatch(fetchExamById({ id, mode: selectedMode })).catch(() => {});
    }
  }, [id, routeMode, dispatch]);

  const questions = Array.isArray(exam?.questions) ? exam.questions : [];
  

  useEffect(() => {
    if (!questions.length || mode !== "EXAM") return;

    const times = {};
    questions.forEach((q, idx) => {
      times[idx] = q.timeLimit || 60;
    });
    setPerQuestionTimeLeft(times);
  }, [questions, mode]);

  useEffect(() => {
    if (mode !== "EXAM") return;
    if (!questions.length) return;

    const timer = setInterval(() => {
      setPerQuestionTimeLeft((prev) => {
        const newTimes = { ...prev };
        const remaining = newTimes[currentQ];

        if (remaining <= 1) {
          newTimes[currentQ] = 0;
          if (currentQ < questions.length - 1) {
            setCurrentQ(currentQ + 1);
          } else {
            handleFinish();
          }
        } else {
          newTimes[currentQ] = remaining - 1;
        }

        return newTimes;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQ, mode, questions]);

  useEffect(() => {
    if (!timerRunning || timeLeft <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleForceEnd("⏱ Time up! Exam auto-submitted.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timerRunning, timeLeft]);

  useEffect(() => {
    if (mode !== "EXAM") return;

    const disableShortcuts = (e) => {
      if (
        e.key === "PrintScreen" ||
        (e.ctrlKey &&
          ["p", "u", "s", "c", "v", "x", "a"].includes(e.key.toLowerCase()))
      ) {
        e.preventDefault();
        addWarning(
          e.key === "PrintScreen"
            ? "Screenshot attempt detected."
            : "Copy/Inspect shortcut used."
        );
        if (e.key === "PrintScreen") {
          try {
            navigator.clipboard.writeText("Screenshot blocked during exam.");
          } catch {}
        }
      }
    };

    const disableContextMenu = (e) => {
      e.preventDefault();
      addWarning("Right-click attempt detected.");
    };

    const handleBlur = () =>
      addWarning("Tab switch or window change detected.");
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && fullscreenActive) {
        addWarning("Exited fullscreen mode.");
      }
    };

    document.addEventListener("keydown", disableShortcuts);
    document.addEventListener("contextmenu", disableContextMenu);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("keydown", disableShortcuts);
      document.removeEventListener("contextmenu", disableContextMenu);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, [fullscreenActive, mode]);

  const safeExitFullscreen = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch {}
    setFullscreenActive(false);
    setTimerRunning(false);
  };

  const reEnterFullscreen = () => {
    const elem = document.documentElement;
    if (elem?.requestFullscreen) {
      elem
        .requestFullscreen()
        .then(() => {
          setFullscreenActive(true);
          setShowWarningModal(false);
          setTimerRunning(true);
          toast.info("✅ Exam resumed in fullscreen.");
        })
        .catch(() => toast.error("Failed to re-enter fullscreen."));
    }
  };

  const addWarning = (reason) => {
    if (mode !== "EXAM") return;
    clearInterval(timerRef.current);
    setTimerRunning(false);
    setWarningCount((prev) => {
      const newCount = prev + 1;
      toast.warn(`⚠️ Warning ${newCount}/${MAX_WARNINGS}: ${reason}`);
      setShowWarningModal(true);
      if (newCount >= MAX_WARNINGS) {
        handleForceEnd("🚫 Maximum warnings reached! Exam terminated.");
      }
      return newCount;
    });
  };

  const startFullscreen = async (selectedMode, desiredCount) => {
    if (!id) return;

    try {
      const res = await dispatch(
        fetchExamById({ id, mode: selectedMode, desiredCount })
      ).unwrap();

      if (selectedMode === "EXAM" && res.accessType === "DEMO") {
        toast.error("🚫 Premium access required for full exam");
        navigate("/dummy-payment");
        return;
      }

      const elem = document.documentElement;
      if (elem?.requestFullscreen) await elem.requestFullscreen();
     
      setMode(selectedMode);
      setShowStartModal(false);
      setTimerRunning(selectedMode === "EXAM");
      setFullscreenActive(true);
      setStartTime(selectedMode === "EXAM" ? new Date().toISOString() : null);
      setCurrentQ(0);
      setFeedback({});
       // ✅ Persist the desiredCount for submit
    setDesiredCount(desiredCount);
      toast.success(
        selectedMode === "EXAM"
          ? "✅ Exam started (fullscreen). Good luck!"
          : "📚 Entered Study Mode. Demo questions shown."
      );
    } catch (err) {
      toast.error("Failed to start exam or enter fullscreen");
      console.error(err);
    }
  };

  const handleSelect = (optionText) => {
    setAnswers((prev) => ({ ...prev, [currentQ]: optionText }));
    setRealAnswer([...realAnswer, { questionIndex: questions[currentQ]?.questionId, answer: optionText }]);
    console.log("Real Answers:", realAnswer);

    if (mode === "STUDY") {
      const correctOption =
        questions[currentQ]?.options.find((o) => o.isCorrect)?.text ||
        "Not specified";
      const isCorrect = correctOption === optionText;
      setFeedback((prev) => ({ ...prev, [currentQ]: isCorrect }));
      toast.info(isCorrect ? "✅ Correct!" : `❌ Wrong! Correct: ${correctOption}`);
    }
  };

  const handleMarkForReview = () => {
    setMarked((prev) => ({ ...prev, [currentQ]: true }));
    handleNext();
  };
  const handleNext = () => {
    if (currentQ < questions.length - 1) setCurrentQ((c) => c + 1);
  };
  const handlePrev = () => {
    if (currentQ > 0) setCurrentQ((c) => c - 1);
  };
  const handleFinish = () => setShowFinishModal(true);

  const confirmFinish = async () => {
    try {
      const endTime = new Date().toISOString();
      await dispatch(
        submitExam({
          examId: id,
          answers: realAnswer,
           desiredCount: desiredCount ,
          mode: mode || "STUDY",
          startTime,
          endTime,
        })
      ).unwrap();

      toast.success("✅ Exam Submitted Successfully!");
      safeExitFullscreen();
      navigate(`/result/${id}`);
    } catch (err) {
      toast.error(err || "Failed to submit exam");
    }
  };

  const handleForceEnd = (msg) => {
    toast.error(msg);
    clearInterval(timerRef.current);
    safeExitFullscreen();
    navigate(`/result/${id}`);
  };

  if (loading)
    return (
      <div className="exam-loading">
        <Spinner animation="border" />
        <p>Loading Exam...</p>
      </div>
    );

  if (error)
    return (
      <div className="exam-error">
        <h5>{error}</h5>
      </div>
    );

  if (!questions.length)
    return (
      <div className="exam-error">
        <h5>No questions available for this exam.</h5>
      </div>
    );

  return (
    <>
      {/* Start Modal */}
      <Modal show={showStartModal} centered backdrop="static">
        <Modal.Header>
          <Modal.Title>Start Exam</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {!hasFullAccess && (
            <Alert variant="warning" className="alert-demo">
              ⚠️ Demo Mode: Only sample questions available.
              <Button
                variant="outline-primary"
                size="sm"
                className="ms-2"
                onClick={() => navigate("/dummy-payment")}
              >
                Unlock Full Exam
              </Button>
            </Alert>
          )}
          <div className="desired-count">
            <label className="fw-semibold">How many questions do you want?</label>
            <input
              type="number"
              className="form-control"
              placeholder="Enter question count"
              min={1}
              max={questions.length}
              value={desiredCount}
              onChange={(e) => setDesiredCount(Number(e.target.value))}
            />
            <small className="text-muted">Max available: {questions.length}</small>
          </div>

          <div className="start-buttons">
            <Button onClick={() => startFullscreen("STUDY")} disabled={!questions.length}>
              Study Mode
            </Button>

            <Button
               onClick={() => startFullscreen("EXAM", Number(desiredCount))}
              disabled={!questions.length || !desiredCount}
            >
              Start Exam ({desiredCount || 0} Qs)
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      {/* Warning Modal */}
      <Modal show={showWarningModal} centered backdrop="static">
        <Modal.Header>
          <Modal.Title>⚠️ Warning {warningCount}/{MAX_WARNINGS}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <p>Unusual activity detected. Exam is paused.</p>
          <p className="fw-bold text-danger mb-0">
            {MAX_WARNINGS - warningCount} warnings left before termination!
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="warning" onClick={() => {setShowWarningModal(false); reEnterFullscreen();}}>
            I Understand
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Finish Modal */}
      <Modal show={showFinishModal} centered>
        <Modal.Header>
          <Modal.Title>📋 Review Before Submitting</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="exam-summary">
            <h6 className="fw-semibold">Exam Summary</h6>
            <ul className="list-unstyled">
              <li>📝 Total Questions: {questions.length}</li>
              <li className="text-success">✅ Answered: {Object.keys(answers).length}</li>
              <li className="text-danger">
                ❌ Not Answered: {questions.length - Object.keys(answers).length - Object.keys(marked).length}
              </li>
              <li className="text-warning">⚠️ Marked for Review: {Object.keys(marked).length}</li>
            </ul>
            <Alert variant="info" className="mt-3">Once submitted, you cannot change your answers.</Alert>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowFinishModal(false)}>
            Go Back to Exam
          </Button>
          <Button variant="danger" onClick={confirmFinish}>
            Submit & End Exam
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Exam Interface */}
      {fullscreenActive && (
        <Container fluid className="exam-container">
          <div className="exam-header">
            <div>
              <h5 className="exam-title">{exam?.title}</h5>
              <div className="exam-date">{new Date().toLocaleDateString()}</div>
            </div>
            {mode === "EXAM" && (
              <div className="exam-timer-warnings">
                <div className={`exam-timer ${perQuestionTimeLeft[currentQ] < 10 ? "text-danger" : "text-success"}`}>
                  ⏱ {Math.floor(perQuestionTimeLeft[currentQ] / 60)}:{String(perQuestionTimeLeft[currentQ] % 60).padStart(2, "0")}
                </div>
                <div className="exam-warnings">Warnings: {warningCount}/{MAX_WARNINGS}</div>
              </div>
            )}
          </div>

          <Row className="mt-3">
            <Col md={9} className="mb-3">
              <Card className="exam-question-card">
                {mode === "EXAM" && <ProgressBar now={((currentQ + 1) / questions.length) * 100} className="mb-3" />}
                <h6 className="fw-semibold mb-3">
                  Q{currentQ + 1}. {questions[currentQ]?.questionText}
                </h6>

                {questions[currentQ]?.options?.map((opt, idx) => {
                  const correctOptionText = questions[currentQ]?.options.find((o) => o.isCorrect)?.text;
                  const isCorrect = opt.text === correctOptionText;
                  const showFeedback = mode === "STUDY" && answers[currentQ] === opt.text;

                  return (
                    <Card
                      key={idx}
                      className={`exam-option-card
                        ${answers[currentQ] === opt.text ? "selected" : ""}
                        ${showFeedback ? (isCorrect ? "correct" : "wrong") : ""}`}
                      onClick={() => handleSelect(opt.text)}
                    >
                      {opt.text}
                      {showFeedback && <span className={`feedback-icon ${isCorrect ? "correct" : "wrong"}`}>{isCorrect ? "✓" : "✗"}</span>}
                    </Card>
                  );
                })}

                <div className="d-flex justify-content-between mt-3">
                  <Button variant="secondary" disabled={currentQ === 0 || perQuestionTimeLeft[currentQ - 1] === 0} onClick={handlePrev}>
                    Previous
                  </Button>

                  <div>
                    <Button variant="outline-warning" className="me-2" onClick={handleMarkForReview}>
                      Mark for Review
                    </Button>
                    {currentQ === questions.length - 1 ? (
                      <Button variant="danger" onClick={handleFinish}>Finish</Button>
                    ) : (
                      <Button variant="primary" onClick={handleNext}>Next</Button>
                    )}
                  </div>
                </div>
              </Card>
            </Col>

            <Col md={3}>
              <Card className="exam-palette-card">
                <h6 className="fw-bold text-center mb-3">Question Palette</h6>
                <div className="palette-buttons">
                  {questions.map((_, idx) => {
                    const isAnswered = answers[idx];
                    const isMarked = marked[idx];
                    const isCurrent = idx === currentQ;
                    let color = "secondary";
                    if (isAnswered) color = "primary";
                    if (isMarked) color = "warning";
                    if (isCurrent) color = "success";
                    return (
                      <Button
                        key={idx}
                        size="sm"
                        variant={color}
                        disabled={perQuestionTimeLeft[idx] === 0}
                        onClick={() => setCurrentQ(idx)}
                        className="palette-button"
                      >
                        {idx + 1}
                      </Button>
                    );
                  })}
                </div>
              </Card>
            </Col>
          </Row>
        </Container>
      )}
    </>
  );
};

export default ExamInterface;
