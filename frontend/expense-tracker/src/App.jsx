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
import { DarkModeProvider } from "./context/DarkModeContext";
import { Toaster } from "react-hot-toast";

const App = () => {
  return (
    <DarkModeProvider>
      <UserProvider>
        <div className="text-xl font-medium" style={{ color: 'var(--text-primary)' }}>
          <Router>
            <Routes>
              <Route path="/" element={<Root />} />
              <Route path="/login" exact element={<Login />} />
              <Route path="/signUp" exact element={<SignUp />} />
              <Route path="/dashboard" exact element={<Home />} />
              <Route path="/income" exact element={<Income />} />
              <Route path="/expense" exact element={<Expense />} />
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
    </DarkModeProvider>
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