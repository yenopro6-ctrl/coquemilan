import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Courses from './pages/Courses.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Lesson from './pages/Lesson.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyCourses from './pages/MyCourses.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import Profile from './pages/Profile.jsx';
import Premium from './pages/Premium.jsx';
import NotFound from './pages/NotFound.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [pathname]);
  return null;
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-loading" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        Chargement de votre espace…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cours" element={<Courses />} />
          <Route path="/cours/:slug" element={<CourseDetail />} />
          <Route path="/cours/:slug/:lessonSlug" element={<Lesson />} />
          <Route path="/premium" element={<Premium />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/inscription" element={<Register />} />
          <Route
            path="/tableau-de-bord"
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />
          <Route
            path="/mes-cours"
            element={
              <Protected>
                <MyCourses />
              </Protected>
            }
          />
          <Route
            path="/progression"
            element={
              <Protected>
                <ProgressPage />
              </Protected>
            }
          />
          <Route
            path="/profil"
            element={
              <Protected>
                <Profile />
              </Protected>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
