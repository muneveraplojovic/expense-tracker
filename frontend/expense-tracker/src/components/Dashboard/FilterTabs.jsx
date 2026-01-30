import React from 'react';

const FilterTabs = ({ activeTab, onTabChange }) => {
  const tabs = [
    { label: "Today", value: "today" },
    { label: "7 Days", value: "7" },
    { label: "30 Days", value: "30" },
    { label: "Year", value: "year" },
  ];

  return (
    <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onTabChange(tab.value)}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all duration-300 ${
            activeTab === tab.value 
              ? "bg-white text-purple-600 shadow-sm" 
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default FilterTabs;