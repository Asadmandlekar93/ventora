import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { lazy, Suspense } from "react";
import { useAuth } from "../context/AuthContext";

const NeuralBackground = lazy(() => import("../components/NeuralBackground"));

export default function MainLayout({ children }) {
  const { logout } = useAuth();
  const isDesktop = window.innerWidth >= 768;

  return (
    <div className="app-root">
      {isDesktop && (
        <Suspense fallback={null}>
          <NeuralBackground />
        </Suspense>
      )}
      <nav className="navbar">
        <div className="nav-left">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/analytics">Analytics</Link>
          <Link to="/competitive">Competitive</Link>
          <Link to="/career">Career</Link>
          <Link to="/planner">Planner</Link>
        </div>

        <div className="nav-right">
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <motion.main
        className="page-container"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.25 }}
      >
        {children}
      </motion.main>
    </div>
  );
}
