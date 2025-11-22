import React from 'react';
import { HiMoon, HiSun } from 'react-icons/hi';
import { useDarkMode } from '../context/DarkModeContext';
import './DarkModeToggle.css';

const DarkModeToggle = () => {
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  return (
    <button
      onClick={toggleDarkMode}
      className="dark-mode-toggle"
      aria-label="Toggle dark mode"
      title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      <div className="icon-container">
        <HiSun 
          className={`icon sun-icon ${!isDarkMode ? 'active' : ''}`}
        />
        <HiMoon 
          className={`icon moon-icon ${isDarkMode ? 'active' : ''}`}
        />
      </div>
    </button>
  );
};

export default DarkModeToggle;