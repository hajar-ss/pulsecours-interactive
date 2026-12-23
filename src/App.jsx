import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CourseProvider } from "./context/CourseContext";
import CourseLayout from "./layouts/CourseLayout";
import SessionPage from "./pages/SessionPage";
import QuizPage from "./pages/QuizPage";
import VotesPage from "./pages/VotesPage";
import BugHuntPage from "./pages/BugHuntPage";
import BadgesPage from "./pages/BadgesPage";
import ProfPage from "./pages/ProfPage";
import "./App.css";

export default function App() {
  return (
    <CourseProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<CourseLayout />}>
            <Route index element={<SessionPage />} />
            <Route path="quiz" element={<QuizPage />} />
            <Route path="votes" element={<VotesPage />} />
            <Route path="bug-hunt" element={<BugHuntPage />} />
            <Route path="badges" element={<BadgesPage />} />
            <Route path="prof" element={<ProfPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CourseProvider>
  );
}