import React from 'react';

export default function SidebarMenuItem({ icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded-lg font-medium text-sm text-right"
    >
      <Icon size={20} className="text-gray-500 dark:text-gray-400" />
      <span>{label}</span>
    </button>
  );
}
