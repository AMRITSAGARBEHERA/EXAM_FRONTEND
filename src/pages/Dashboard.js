import React, { useEffect, useState } from "react";
import {
  Container,
  Card,
  Button,
  Table,
  Spinner,
  Modal,
  Form,
  Pagination,
  InputGroup,
} from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  fetchExams,
  createExam,
  updateExam,
  deleteExam,
} from "../features/dashboard/dashboardThunks";
import { Pencil, Trash2 } from "lucide-react";
import ExamForm from "../components/ExamForm";
import DashboardNavbar from "../components/DashboardNavbar"; // ✅ Imported shared navbar
import QuestionManager from "../components/QuestionManager";

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { exams, loading, error, message } = useSelector(
    (state) => state.dashboard
  );

  const [showModal, setShowModal] = useState(false);
  const [editExam, setEditExam] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);

  const [newExam, setNewExam] = useState({
    title: "",
    subject: "",
    duration: "",
    totalQuestions: "",
    isFree: true,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    dispatch(fetchExams());
  }, [dispatch]);

  // ✅ Handle single green toast
  useEffect(() => {
    toast.dismiss();
    if (message)
      toast.success(message, { style: { backgroundColor: "#28a745", color: "#fff" } });
    if (error)
      toast.error(error, { style: { backgroundColor: "#dc3545", color: "#fff" } });
  }, [message, error]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewExam({ ...newExam, [name]: type === "checkbox" ? checked : value });
  };

  const handleCreateExam = (e) => {
    e.preventDefault();
    if (!newExam.title || !newExam.subject || !newExam.duration || !newExam.totalQuestions) {
      toast.dismiss();
      toast.warn("Please fill all required fields!", {
        style: { backgroundColor: "#ffc107", color: "#000" },
      });
      return;
    }

    dispatch(createExam(newExam)).then(() => {
      toast.dismiss();
      toast.success("Exam created successfully!", {
        style: { backgroundColor: "#28a745", color: "#fff" },
      });
      setShowModal(false);
      setNewExam({
        title: "",
        subject: "",
        duration: "",
        totalQuestions: "",
        isFree: true,
      });
    });
  };

  const handleEdit = (data) => {
    dispatch(updateExam({ id: editExam._id, data })).then(() => {
      toast.dismiss();
      toast.success("Exam updated successfully!", {
        style: { backgroundColor: "#28a745", color: "#fff" },
      });
      setEditExam(null);
    });
  };

  const handleDeleteConfirm = () => {
    if (selectedExam) {
      dispatch(deleteExam(selectedExam._id)).then(() => {
        toast.dismiss();
        toast.success("Exam deleted successfully!", {
          style: { backgroundColor: "#28a745", color: "#fff" },
        });
        setShowDeleteModal(false);
        setSelectedExam(null);
      });
    }
  };

  // 🔍 Filter + Sort + Pagination
  const filteredExams = exams.filter(
    (exam) =>
      exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedExams = [...filteredExams].sort((a, b) => {
    if (!sortField) return 0;
    const valA = a[sortField];
    const valB = b[sortField];
    if (typeof valA === "string") {
      return sortOrder === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    } else {
      return sortOrder === "asc" ? valA - valB : valB - valA;
    }
  });

  const indexOfLastExam = currentPage * itemsPerPage;
  const indexOfFirstExam = indexOfLastExam - itemsPerPage;
  const currentExams = sortedExams.slice(indexOfFirstExam, indexOfLastExam);
  const totalPages = Math.ceil(sortedExams.length / itemsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  return (
    <>
      {/* ✅ Fixed Navbar */}
      <DashboardNavbar />

      <Container className="admin-dashboard mt-navbar">
        <Card className="p-4 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="fw-bold text-primary">Admin Dashboard</h3>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              + Create Exam
            </Button>
          </div>

          <InputGroup className="mb-3">
            <Form.Control
              type="text"
              placeholder="Search by Title or Subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          {loading ? (
            <div className="text-center my-4">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : currentExams && currentExams.length > 0 ? (
            <>
              <Table bordered hover responsive className="mt-3 text-center align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Sl No.</th>
                    <th onClick={() => handleSort("title")} style={{ cursor: "pointer" }}>
                      Title
                    </th>
                    <th onClick={() => handleSort("subject")} style={{ cursor: "pointer" }}>
                      Subject
                    </th>
                    <th>Duration</th>
                    <th>Total Questions</th>
                    <th>Exam Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
               <tbody>
  {currentExams.map((exam, index) => (
    <React.Fragment key={exam._id}>
      <tr>
        <td>{indexOfFirstExam + index + 1}</td>
        <td>{exam.title}</td>
        <td>{exam.subject}</td>
        <td>{exam.duration} mins</td>
        <td>{exam.totalQuestions}</td>
        <td>
          {exam.isFree ? (
            <span className="text-success fw-bold">Free</span>
          ) : (
            <span className="text-danger fw-bold">Paid</span>
          )}
        </td>
        <td>
          <Button
            variant="link"
            className="p-1 me-2 text-warning"
            onClick={() => setEditExam(exam)}
            title="Edit Exam"
          >
            <Pencil size={18} />
          </Button>
          <Button
            variant="link"
            className="p-1 text-danger"
            onClick={() => {
              setSelectedExam(exam);
              setShowDeleteModal(true);
            }}
            title="Delete Exam"
          >
            <Trash2 size={18} />
          </Button>

          {/* ✅ Toggle Question Manager */}
          <Button
            variant="link"
            className="p-1 text-primary"
            onClick={() =>
              setSelectedExam(selectedExam?._id === exam._id ? null : exam)
            }
            title="Manage Questions"
          >
            🧠 Manage
          </Button>
        </td>
      </tr>

      {/* ✅ Conditionally render QuestionManager */}
      {selectedExam?._id === exam._id && (
        <tr>
          <td colSpan="7">
            <QuestionManager exam={exam} />
          </td>
        </tr>
      )}
    </React.Fragment>
  ))}
</tbody>

              </Table>

              <div className="d-flex justify-content-center mt-3">
                <Pagination>
                  {[...Array(totalPages)].map((_, i) => (
                    <Pagination.Item
                      key={i + 1}
                      active={i + 1 === currentPage}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </Pagination.Item>
                  ))}
                </Pagination>
              </div>
            </>
          ) : (
            <p className="text-center text-muted">No exams available yet.</p>
          )}
        </Card>

        {/* Edit Modal */}
        <ExamForm
          show={!!editExam}
          handleClose={() => setEditExam(null)}
          onSubmit={handleEdit}
          initialData={editExam}
        />

        {/* Create Modal */}
        <Modal show={showModal} onHide={() => setShowModal(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Create New Exam</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form onSubmit={handleCreateExam}>
              <Form.Group className="mb-3">
                <Form.Label>Title</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={newExam.title}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Subject</Form.Label>
                <Form.Control
                  type="text"
                  name="subject"
                  value={newExam.subject}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Duration (minutes)</Form.Label>
                <Form.Control
                  type="number"
                  name="duration"
                  value={newExam.duration}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Total Questions</Form.Label>
                <Form.Control
                  type="number"
                  name="totalQuestions"
                  value={newExam.totalQuestions}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  name="isFree"
                  label="Free Exam?"
                  checked={newExam.isFree}
                  onChange={handleChange}
                />
              </Form.Group>

              <Button variant="success" type="submit" className="w-100">
                Create
              </Button>
            </Form>
          </Modal.Body>
        </Modal>

        {/* Delete Modal */}
        <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Confirm Delete</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p>
              Are you sure you want to delete <strong>{selectedExam?.title}</strong>?
            </p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>
              Yes, Delete
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
};

export default AdminDashboard;
