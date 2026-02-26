import React, { useContext } from "react"; // Rešava sliku br. 2
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"; // Ovde uvozimo Router SAMO JEDNOM (rešava sliku br. 3)

import Login from "./pages/auth/Login";
import SignUp from "./pages/auth/SignUp";
import Home from "./pages/Dashboard/Home";
import Income from "./pages/Dashboard/Income";
import Expense from "./pages/Dashboard/Expense";
import UserProvider, { UserContext } from "./context/userContext"; 
import { Toaster } from "react-hot-toast";
import Profile from "./pages/Dashboard/Profile";
import About from "./pages/Dashboard/About";
import AdminDashboard from "./pages/Dashboard/AdminDashboard";

const AppContent = () => {
  const { user, loading } = useContext(UserContext);

  // Dok se podaci učitavaju sa servera, prikaži nešto da sprečiš refresh petlju
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Učitavanje...</p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Root user={user} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signUp" element={<SignUp />} />
        
        {/* Zaštićene rute - ako nema usera, Navigate će ih izbaciti (opciono) */}
        <Route path="/dashboard" element={user ? <Home /> : <Navigate to="/login" />} />
        <Route path="/income" element={user ? <Income /> : <Navigate to="/login" />} />
        <Route path="/expense" element={user ? <Expense /> : <Navigate to="/login" />} />
        <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
        <Route path="/about" element={user ? <About /> : <Navigate to="/login" />} />
        <Route path="/admin" element={user ? <AdminDashboard /> : <Navigate to="/login" />} />
      </Routes>
      <Toaster position="bottom-right" />
    </Router>
  );
};

// Root komponenta koja odlučuje gde ideš kad se tek otvori sajt
const Root = ({ user }) => {
  return user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />;
};

const App = () => {
  return (
    <UserProvider>
      <div className="text-xl font-medium" style={{ color: "var(--text-primary)" }}>
        <AppContent />
      </div>
    </UserProvider>
  );
};

export default App;