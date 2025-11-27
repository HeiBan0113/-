import React from 'react';
import { DogStats } from '../types';

interface StatusHeaderProps {
  stats: DogStats;
}

const ProgressBar: React.FC<{ label: string; value: number; color: string; icon: string }> = ({ label, value, color, icon }) => (
  <div className="flex flex-col w-full mb-2">
    <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
      <span className="flex items-center gap-1">{icon} {label}</span>
      <span>{Math.round(value)}%</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <div 
        className={`h-2.5 rounded-full transition-all duration-500 ease-out ${color}`} 
        style={{ width: `${Math.max(5, Math.min(100, value))}%` }}
      ></div>
    </div>
  </div>
);

const StatusHeader: React.FC<StatusHeaderProps> = ({ stats }) => {
  return (
    <div className="w-full bg-white/80 backdrop-blur-md p-4 rounded-b-3xl shadow-sm border-b border-pink-100 sticky top-0 z-10">
      <div className="grid grid-cols-2 gap-4">
        <ProgressBar label="飽食度" value={stats.hunger} color="bg-orange-400" icon="🍗" />
        <ProgressBar label="開心" value={stats.happiness} color="bg-pink-400" icon="💖" />
        <ProgressBar label="活力" value={stats.energy} color="bg-blue-400" icon="⚡" />
        <ProgressBar label="好感度" value={stats.affection} color="bg-red-500" icon="🥰" />
      </div>
    </div>
  );
};

export default StatusHeader;