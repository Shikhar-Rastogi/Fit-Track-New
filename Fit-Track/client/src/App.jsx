import { ThemeProvider, styled } from "styled-components";
import { lightTheme } from "./utils/Themes";
import {
  BrowserRouter,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import Authentication from "./pages/Authentication";
import Layout from "./components/layout/Layout";
import LandingPage from "./Landingpage";
import Dashboard from "./pages/Dashboard";
import Workouts from "./pages/Workouts";
import Tutorials from "./pages/Tutorials";
import Blogs from "./pages/Blogs";
import Contact from "./pages/Contact";
import Profile from "./pages/Profile";

import ChatWindow from "./components/chat/ChatWindow";

/* ---------- Root Container ---------- */

const Container = styled.div`
  width: 100%;
  min-height: 100vh;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
`;

/* ---------- Protected Route ---------- */

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useSelector((state) => state.user);
  return currentUser ? children : <Navigate to="/auth" replace />;
};

function App() {
  console.log("VITE_API_URL:", import.meta.env.VITE_API_URL);

  const { currentUser } = useSelector((state) => state.user);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const openChat = () => setChatOpen(true);
    window.addEventListener("open-ai-chat", openChat);
    return () => window.removeEventListener("open-ai-chat", openChat);
  }, []);

  return (
    <ThemeProvider theme={lightTheme}>
      <BrowserRouter>
        <Container>
          <Routes>
            {/* -------- PUBLIC ROUTES -------- */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<Authentication />} />

            {/* -------- PROTECTED ROUTES -------- */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/workouts"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Workouts />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/tutorials"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Tutorials />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/blogs"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Blogs />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/contact"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Contact />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>

          {/* -------- GLOBAL CHAT -------- */}
          {currentUser && chatOpen && (
            <ChatWindow
              user={currentUser}
              onClose={() => setChatOpen(false)}
            />
          )}
        </Container>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
