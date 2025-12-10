import React, { useEffect } from "react";
import { Container, Table, Card, Button, Alert } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardData } from "../../features/dashboard/dashboardThunks";
import { useNavigate } from "react-router-dom";
import DashboardNavbar from "../../components/DashboardNavbar";
import { BarChart2 } from "lucide-react";

const ResultsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { recentAttempts, loading, error } = useSelector(
    (state) => state.dashboard
  );

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  return (
    <>
      <DashboardNavbar />

      <Container className="mt-navbar mb-5">
        <h2 className="fw-bold text-primary mb-4">Recent Exam Attempts</h2>

        {error && <Alert variant="danger">{error}</Alert>}

        {recentAttempts?.length > 0 ? (
          <Card className="shadow-sm border-0">
            <Card.Body>
              <Table hover responsive className="align-middle mb-0">
                <thead className="table-light">
                  <tr className="text-center">
                    <th>Sl. No</th>
                    <th>Exam Name</th>
                    <th>Date</th>
                    <th>Score</th>
                    <th>Status</th>
                    <th>View Result</th>
                  </tr>
                </thead>
                <tbody className="text-center">
                  {recentAttempts.map((attempt, index) => (
                    <tr key={attempt._id || index}>
                      <td>{index + 1}</td>
                      <td>{attempt.examTitle}</td>
                      <td>
                        {new Date(attempt.date).toLocaleDateString("en-IN")}
                      </td>
                      <td>
                        <strong>{attempt.score}%</strong>
                      </td>
                      <td>
                        {attempt.status === "Passed" ? (
                          <span className="badge bg-success">Passed</span>
                        ) : (
                          <span className="badge bg-danger">Failed</span>
                        )}
                      </td>
                      <td>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() =>
                            navigate(`/exam-result/${attempt.examId}`)
                          }
                        >
                          <BarChart2 size={16} className="me-1" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        ) : (
          <p className="text-center text-muted mt-5">
            No exam attempts found yet.
          </p>
        )}
      </Container>
    </>
  );
};

export default ResultsPage;
