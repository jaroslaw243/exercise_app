import { type FC } from "react";
import AppLayout from "../components/appLayout";
import {
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import useExercises from "../hooks/useExercises";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import type { ExerciseStatus } from "../api/types";
import { useNavigate } from "react-router-dom";

const getStatusChip = (status: ExerciseStatus) => {
  switch (status) {
    case "in_progress":
      return <Chip label="In progress" color="warning" />;
    case "done":
      return <Chip label="Done" color="success" />;
    case "to_do":
    default:
      return <Chip label="To do" color="primary" />;
  }
};

const Home: FC = () => {
  const navigate = useNavigate();
  const { data: exercisesData, isLoading: areExercisesLoading } =
    useExercises();

  if (areExercisesLoading) {
    return <CircularProgress />;
  }

  return (
    <AppLayout>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell align="right">Start date</TableCell>
              <TableCell align="right">End date</TableCell>
              <TableCell align="right">Status</TableCell>
              <TableCell align="right">Device name</TableCell>
              <TableCell align="right">Parameters</TableCell>
              <TableCell align="right"> </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {exercisesData?.exercises &&
              exercisesData?.exercises.map((row, index) => (
                <TableRow
                  key={`exercise-row-${index}`}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell component="th" scope="row">
                    {row.id}
                  </TableCell>
                  <TableCell align="right">
                    {row.start_date
                      ? new Date(row.start_date).toLocaleString()
                      : "-"}
                  </TableCell>
                  <TableCell align="right">
                    {row.end_date
                      ? new Date(row.end_date).toLocaleString()
                      : "-"}
                  </TableCell>
                  <TableCell align="right">
                    {getStatusChip(row.status)}
                  </TableCell>
                  <TableCell align="right">{row.device_name}</TableCell>
                  <TableCell align="right">{row.parameters}</TableCell>
                  <TableCell align="right">
                    {row.status !== "done" && (
                      <Button
                        aria-label="run exercise"
                        onClick={() => {
                          navigate(`/exercise/${row.id}`);
                        }}
                        variant="outlined"
                        endIcon={<PlayArrowIcon />}
                      >
                        {row.status === "in_progress" ? "Continue" : "Start"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </AppLayout>
  );
};

export default Home;
