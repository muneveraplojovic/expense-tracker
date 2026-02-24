import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "../src/pages/auth/Login";
import SignUp from "../src/pages/auth/SignUp";
import Home from "../src/pages/Dashboard/Home";
import Income from "../src/pages/Dashboard/Income";
import Expense from "../src/pages/Dashboard/Expense";
import UserProvider from "./context/userContext";
import { Toaster } from "react-hot-toast";
import Profile from "./pages/Dashboard/Profile";
import About from "./pages/Dashboard/About";
import AdminDashboard from "../src/pages/Dashboard/AdminDashboard";

const App = () => {
  return (
    <UserProvider>
      <div
        className="text-xl font-medium"
        style={{ color: "var(--text-primary)" }}
      >
        <Router>
          <Routes>
            <Route path="/" element={<Root />} />
            <Route path="/login" exact element={<Login />} />
            <Route path="/signUp" exact element={<SignUp />} />
            <Route path="/dashboard" exact element={<Home />} />
            <Route path="/income" exact element={<Income />} />
            <Route path="/expense" exact element={<Expense />} />
            <Route path="/profile" exact element={<Profile />} />
            <Route path="/about" exact element={<About />} />
            <Route path="/admin" exact element={<AdminDashboard />} />
          </Routes>
          <Toaster
            position="bottom-right"
            reverseOrder={false}
            toastOptions={{
              style: {
                fontSize: "14px",
                borderRadius: "10px",
                background: "white",
                color: "black",
              },
            }}
          />
        </Router>
      </div>
    </UserProvider>
  );
};

const Root = () => {
  const isAuthenticated = !!localStorage.getItem("token");
  return isAuthenticated ? (
    <Navigate to="/dashboard" />
  ) : (
    <Navigate to="/login" />
  );
};

export default App;
