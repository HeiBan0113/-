
import React, { useState, useEffect, useRef } from 'react';
import { AnimationState, DogAction } from '../types';

interface DogAvatarProps {
  action: DogAction;
  animation: AnimationState;
  onClick: (e: React.MouseEvent) => void;
}

const DogAvatar: React.FC<DogAvatarProps> = ({ action, animation, onClick }) => {
  // Position in percentage (0-100) relative to container
  const [pos, setPos] = useState({ x: 50, y: 60 });
  const [isFacingRight, setIsFacingRight] = useState(true);
  const [isWalking, setIsWalking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Roaming Logic
  useEffect(() => {
    // Only roam if IDLE
    if (action !== DogAction.IDLE) {
      setIsWalking(false);
      // Optional: Move to center for certain actions like Eating
      if (action === DogAction.EATING) {
        setPos({ x: 50, y: 70 });
      }
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const roam = () => {
      // Pick a random spot on the "floor" (lower 50% of screen usually)
      const newX = 15 + Math.random() * 70; // Keep within 15-85% width
      const newY = 30 + Math.random() * 50; // Keep within 30-80% height of the container

      // Determine direction
      if (newX > pos.x) setIsFacingRight(true);
      else setIsFacingRight(false);

      setIsWalking(true);
      setPos({ x: newX, y: newY });

      // Stop walking animation after movement duration (approx 2s for transition)
      setTimeout(() => {
        setIsWalking(false);
      }, 2000);

      // Schedule next move
      const nextMoveDelay = 3000 + Math.random() * 5000;
      timerRef.current = setTimeout(roam, nextMoveDelay);
    };

    // Start roaming loop
    timerRef.current = setTimeout(roam, 1000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [action]); // Re-run when action changes (resets roaming when going back to IDLE)

  const getAnimationClass = () => {
    if (isWalking) return 'walking'; // CSS class in index.html for bobbing
    
    switch (animation) {
      case 'bounce': return 'animate-bounce';
      case 'spin': return 'animate-[spin_0.8s_ease-in-out_infinite]';
      case 'wiggle': return 'animate-[pulse_0.5s_ease-in-out_infinite]';
      case 'sleeping': return 'opacity-80 grayscale-[0.3] scale-95';
      default: return 'animate-[bounce_3s_infinite]'; // Idle breathing
    }
  };

  return (
    <div 
      className="absolute transition-all duration-[2000ms] ease-in-out z-10 cursor-pointer select-none touch-manipulation"
      style={{ 
        left: `${pos.x}%`, 
        top: `${pos.y}%`,
        transform: `translate(-50%, -50%)`, // Center the pivot
      }}
      onClick={onClick}
    >
      {/* Speech Bubble / Zzz anchor point */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-48 flex justify-center pointer-events-none">
         {action === DogAction.SLEEPING && <span className="text-4xl animate-pulse">💤</span>}
         {animation === 'wiggle' && <span className="text-4xl animate-bounce">❤️</span>}
         {action === DogAction.EATING && <span className="text-4xl animate-bounce">🍖</span>}
      </div>

      {/* The Custom SVG Maltese Avatar - Sticker Style */}
      <div 
        className={`w-60 h-60 md:w-72 md:h-72 transition-transform duration-300 drop-shadow-xl ${getAnimationClass()}`}
        style={{ transform: isFacingRight ? 'scaleX(-1)' : 'scaleX(1)' }} // Flip sprite
      >
        <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" className="w-full h-full overflow-visible">
          
          {/* Tail - Fluffy Plume */}
          <path d="M280,250 Q330,200 350,230 Q370,260 330,290 Q300,310 280,270" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" className="animate-[wiggle_1s_ease-in-out_infinite] origin-bottom-left" style={{transformOrigin: '280px 250px'}}/>

          {/* Back Left Leg */}
          <path d="M260,320 Q260,360 280,360 Q300,360 300,320" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" />

          {/* Body - Compact and Cute */}
          <path d="M120,250 C120,180 280,180 280,250 C280,320 280,340 240,350 L160,350 C120,340 120,320 120,250" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" />

          {/* Front Legs - Stubby */}
          <path d="M150,310 L150,360 Q150,375 170,375 Q190,375 190,360 L190,310" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" />
          <path d="M210,310 L210,360 Q210,375 230,375 Q250,375 250,360 L250,310" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" />

          {/* Head - Large, Soft Round Shape (Sticker Style) */}
          <path d="M100,150 C80,250 120,290 200,290 C280,290 320,250 300,150 C290,100 260,60 200,60 C140,60 110,100 100,150" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" />

          {/* Ears - Very Fluffy and Droopy */}
          <path d="M110,120 Q50,140 60,200 Q70,250 120,230" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" />
          <path d="M290,120 Q350,140 340,200 Q330,250 280,230" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="5" />

          {/* Face Details Group */}
          <g transform="translate(0, 10)">
             {/* Eyes - Big shiny anime eyes (Key feature) */}
             <ellipse cx="160" cy="170" rx="20" ry="24" fill="#1F2937" />
             <circle cx="168" cy="162" r="7" fill="white" />
             <circle cx="156" cy="180" r="4" fill="white" opacity="0.5" />

             <ellipse cx="240" cy="170" rx="20" ry="24" fill="#1F2937" />
             <circle cx="248" cy="162" r="7" fill="white" />
             <circle cx="236" cy="180" r="4" fill="white" opacity="0.5" />

             {/* Nose - Small Button */}
             <path d="M190,195 Q200,188 210,195 Q200,208 190,195" fill="#1F2937" />
             
             {/* Mouth - W shape */}
             <path d="M190,215 Q180,225 170,215" fill="none" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
             <path d="M210,215 Q220,225 230,215" fill="none" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
             
             {/* Tongue - Iconic Pink U-shape */}
             <path d="M192,216 Q200,245 208,216" fill="#FB7185" stroke="#F43F5E" strokeWidth="2" />
             
             {/* Cheeks - Pink Blush */}
             <ellipse cx="125" cy="205" rx="14" ry="9" fill="#FBCFE8" opacity="0.6" />
             <ellipse cx="275" cy="205" rx="14" ry="9" fill="#FBCFE8" opacity="0.6" />
          </g>

          {/* Fluff Tuft on Head */}
          <path d="M185,62 Q200,40 215,62" fill="none" stroke="#E5E7EB" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>

      {/* Shadow */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-40 h-8 bg-black/10 rounded-[50%] blur-md"></div>
    </div>
  );
};

export default DogAvatar;
