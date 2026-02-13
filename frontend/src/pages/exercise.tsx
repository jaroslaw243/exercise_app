import type { FC } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  CircularProgress,
  IconButton,
  Snackbar,
  Typography,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import AppLayout from "../components/appLayout";
import useStartExercise from "../hooks/useExerciseStart";
import useFinishExercise from "../hooks/useFinishExercise";

const TOTAL = 15;
const SNACKBAR_DELAY_MS = 4000;

const Exercise: FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const {
    mutateAsync: startExercise,
    isPending: isStartPending,
    isError: isStartError,
    error: startError,
  } = useStartExercise();

  const {
    mutateAsync: finishExercise,
    isPending: isFinishPending,
    isError: isFinishError,
    isSuccess: isFinishSuccess,
    error: finishError,
  } = useFinishExercise();

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const intervalRef = useRef<number | null>(null);
  const finishingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  if (!id) {
    return <Navigate to={"/"} />;
  }

  const start = async () => {
    if (running) return;

    await startExercise(id);

    setRunning(true);
    setElapsed(0);

    intervalRef.current = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;

        if (next >= TOTAL) {
          // stop timer immediately
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setRunning(false);

          if (!isFinishPending && !finishingRef.current) {
            finishingRef.current = true;
            void finishExercise(id).finally(() => {
              finishingRef.current = false;
            });
          }

          return TOTAL;
        }

        return next;
      });
    }, 1000);
  };

  const progress = (elapsed / TOTAL) * 100;

  return (
    <AppLayout>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          marginTop: "64px",
        }}
      >
        <Box sx={{ position: "relative", width: 220, height: 220 }}>
          {/* Progress circle */}
          <CircularProgress
            variant="determinate"
            value={progress}
            size={220}
            thickness={3}
            sx={{
              position: "absolute",
              inset: 0,
              transform: "rotate(-90deg)", // start from top
            }}
          />

          {/* Play button */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconButton
              onClick={start}
              disabled={
                running || isStartPending || isFinishPending || isFinishSuccess
              }
              sx={{
                width: 170,
                height: 170,
                borderRadius: "50%",
                border: "3px solid",
                borderColor: "divider",
              }}
            >
              <PlayArrowIcon sx={{ fontSize: 120 }} />
            </IconButton>
          </Box>
        </Box>

        <Typography variant="h4" sx={{ fontVariantNumeric: "tabular-nums" }}>
          {running
            ? `${TOTAL - elapsed}s`
            : isFinishPending
              ? "Processing result..."
              : "Ready"}
        </Typography>

        <Snackbar
          open={isStartError}
          autoHideDuration={SNACKBAR_DELAY_MS}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          onClose={() => {
            navigate("/");
          }}
        >
          <Alert severity="error">
            {`We couldn't start the exercise - ${startError?.message ?? "unknown error"}`}
          </Alert>
        </Snackbar>

        <Snackbar
          open={isFinishError}
          autoHideDuration={SNACKBAR_DELAY_MS}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          onClose={() => {
            navigate("/");
          }}
        >
          <Alert severity="error">
            {`We couldn't finish the exercise - ${finishError?.message ?? "unknown error"}`}
          </Alert>
        </Snackbar>

        <Snackbar
          open={isFinishSuccess}
          autoHideDuration={SNACKBAR_DELAY_MS}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          onClose={() => {
            navigate("/");
          }}
        >
          <Alert severity="success">{"Exercise finished!"}</Alert>
        </Snackbar>
      </Box>
    </AppLayout>
  );
};

export default Exercise;
