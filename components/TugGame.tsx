import React, { useState, useEffect, useCallback } from 'react';

interface TugGameProps {
  onComplete: (success: boolean) => void;
  isActive: boolean;
}

const TugGame: React.FC<TugGameProps> = ({ onComplete, isActive }) => {
  const [progress, setProgress] = useState(50);
  const [timeLeft, setTimeLeft] = useState(5);

  const handleClick = () => {
    if (!isActive) return;
    setProgress((prev) => Math.min(100, prev + 5));
  };

  // Game timer
  useEffect(() => {
    if (!isActive) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive]);

  // Opponent (Dog) pull logic
  useEffect(() => {
    if (!isActive || timeLeft === 0) return;

    const pullInterval = setInterval(() => {
      setProgress((prev) => Math.max(0, prev - 4)); // Dog pulls back
    }, 100);

    return () => clearInterval(pullInterval);
  }, [isActive, timeLeft]);

  // Win/Loss Condition check
  useEffect(() => {
    if (!isActive) return;

    if (progress >= 100) {
      onComplete(true);
    } else if (progress <= 0 || timeLeft === 0) {
      // If time runs out, if progress > 50 user wins, else dog wins
      if (timeLeft === 0) {
        onComplete(progress > 50);
      }
      if (progress <= 0) {
        onComplete(false);
      }
    }
  }, [progress, timeLeft, isActive, onComplete]);

  // Reset state when game starts
  useEffect(() => {
    if (isActive) {
      setProgress(50);
      setTimeLeft(5);
    }
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm rounded-xl">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-3/4 max-w-sm text-center animate-bounce">
        <h3 className="text-xl font-bold text-pink-600 mb-2">拔河比賽！</h3>
        <p className="text-gray-600 text-sm mb-4">快速點擊來贏得玩具！</p>
        
        <div className="relative w-full h-6 bg-gray-200 rounded-full mb-2 overflow-hidden border-2 border-gray-300">
           {/* Center Marker */}
           <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gray-400 z-10 transform -translate-x-1/2"></div>
           
           <div 
             className="h-full bg-gradient-to-r from-red-400 to-pink-500 transition-all duration-75"
             style={{ width: `${progress}%` }}
           ></div>
        </div>

        <div className="flex justify-between text-xs font-bold text-gray-500 mb-4">
          <span>🐶 狗狗</span>
          <span>你 👤</span>
        </div>

        <button 
          onClick={handleClick}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg transform active:scale-95 transition-transform text-lg"
        >
          拉！ (Pull)
        </button>
        
        <div className="mt-2 text-sm font-mono text-gray-400">剩餘 {timeLeft} 秒</div>
      </div>
    </div>
  );
};

export default TugGame;