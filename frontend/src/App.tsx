import AuthWrapper from "./components/authWrapper";
import Exercise from "./pages/exercise";
import Home from "./pages/home";
import LoginPage from "./pages/login";
import { Route, Routes, Navigate } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <AuthWrapper>
            <Home />
          </AuthWrapper>
        }
      />

      <Route
        path="/exercise/:id"
        element={
          <AuthWrapper>
            <Exercise />
          </AuthWrapper>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
