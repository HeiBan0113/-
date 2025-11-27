
import React, { useState, useEffect } from 'react';
import { DogStats, DogAction, AnimationState, ChatMessage } from './types';
import { getPuppyReaction } from './services/geminiService';
import StatusHeader from './components/StatusHeader';
import TugGame from './components/TugGame';
import DogAvatar from './components/DogAvatar';

interface Heart {
  id: number;
  x: number;
  y: number;
}

const App: React.FC = () => {
  // Game State
  const [stats, setStats] = useState<DogStats>({
    hunger: 70,
    happiness: 80,
    energy: 90,
    affection: 10
  });
  const [currentAction, setCurrentAction] = useState<DogAction>(DogAction.IDLE);
  const [animation, setAnimation] = useState<AnimationState>('idle');
  const [hearts, setHearts] = useState<Heart[]>([]);
  
  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([{
    text: "汪！我想你了！🐶",
    sender: 'dog',
    timestamp: Date.now()
  }]);
  const [isTyping, setIsTyping] = useState(false);

  // Mini-game State
  const [isPlayingGame, setIsPlayingGame] = useState(false);

  // Decay timer (Heartbeat)
  useEffect(() => {
    const timer = setInterval(() => {
      setStats(prev => ({
        hunger: Math.max(0, prev.hunger - 0.5), 
        happiness: Math.max(0, prev.happiness - 0.2), 
        energy: currentAction === DogAction.SLEEPING ? Math.min(100, prev.energy + 2) : Math.max(0, prev.energy - 0.1),
        affection: prev.affection 
      }));
    }, 2000);
    return () => clearInterval(timer);
  }, [currentAction]);

  // Interaction Handler
  const handleInteraction = async (action: string, promptOverride?: string) => {
    if (isPlayingGame) return;
    if (currentAction === DogAction.SLEEPING && action !== 'Wake Up') {
      addMessage("呼嚕... (他在睡覺)", 'dog');
      return;
    }

    let newStats = { ...stats };
    let anim: AnimationState = 'idle';

    switch (action) {
      case 'Feed':
        if (stats.hunger >= 100) {
          addMessage("吃不下了！🤢", 'dog');
          return;
        }
        newStats.hunger = Math.min(100, stats.hunger + 30);
        newStats.happiness = Math.min(100, stats.happiness + 5);
        anim = 'bounce';
        setCurrentAction(DogAction.EATING);
        break;
      
      case 'Pet':
        newStats.happiness = Math.min(100, stats.happiness + 5);
        newStats.affection = Math.min(100, stats.affection + 2);
        anim = 'wiggle';
        setCurrentAction(DogAction.PETTING);
        break;

      case 'Spin':
        if (stats.energy < 15) {
          addMessage("我太想睡了，轉不動...", 'dog');
          return;
        }
        newStats.energy -= 10;
        newStats.affection += 5;
        anim = 'spin';
        setCurrentAction(DogAction.TRAINING);
        break;

      case 'Sleep':
        setCurrentAction(DogAction.SLEEPING);
        anim = 'sleeping';
        break;

      case 'Wake Up':
        setCurrentAction(DogAction.IDLE);
        anim = 'bounce';
        break;
        
      case 'GameResultWin':
        newStats.happiness = Math.min(100, stats.happiness + 30);
        newStats.energy -= 20;
        newStats.affection += 10;
        anim = 'bounce';
        break;

      case 'GameResultLoss':
        newStats.happiness = Math.min(100, stats.happiness + 10);
        newStats.energy -= 15;
        anim = 'idle';
        break;
    }

    setStats(newStats);
    setAnimation(anim);
    
    if (action !== 'Sleep') {
      setTimeout(() => {
        setAnimation('idle');
        setCurrentAction(DogAction.IDLE);
      }, 2500);
    }

    if (action !== 'Sleep' && action !== 'Wake Up') {
      setIsTyping(true);
      const reaction = await getPuppyReaction(action, newStats, promptOverride);
      addMessage(reaction, 'dog');
      setIsTyping(false);
    } else if (action === 'Sleep') {
      addMessage("晚安！🌙", 'dog');
    }
  };

  const spawnHearts = (x: number, y: number) => {
    const id = Date.now();
    setHearts(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setHearts(prev => prev.filter(h => h.id !== id));
    }, 1000);
  };

  const handlePetClick = (e: React.MouseEvent) => {
    // Only spawn hearts and trigger Pet action if clicked directly
    spawnHearts(e.clientX, e.clientY);
    handleInteraction('Pet', '摸摸你的肚子！(I rubbed your belly)');
  };

  const addMessage = (text: string, sender: 'user' | 'dog') => {
    setChatHistory(prev => [...prev.slice(-3), { text, sender, timestamp: Date.now() }]);
  };

  const startTugGame = () => {
    if (stats.energy < 20) {
      addMessage("太累了... 🥱", 'dog');
      return;
    }
    setIsPlayingGame(true);
    setCurrentAction(DogAction.PLAYING);
  };

  const endTugGame = (win: boolean) => {
    setIsPlayingGame(false);
    if (win) {
      handleInteraction('GameResultWin', '我贏了拔河比賽！');
    } else {
      handleInteraction('GameResultLoss', '小狗贏了拔河比賽！');
    }
  };

  return (
    <div className="relative w-full h-screen bg-[#fff1f2] flex flex-col font-sans overflow-hidden">
      
      {/* Decorative Floor Horizon */}
      <div className="absolute bottom-0 w-full h-[60%] bg-gradient-to-t from-pink-100/60 to-transparent pointer-events-none"></div>

      {/* 1. Header & Stats (Fixed Top) */}
      <StatusHeader stats={stats} />

      {/* 2. Chat Overlay (Float Top Center) */}
      <div className="absolute top-28 left-0 right-0 z-20 px-4 pointer-events-none flex flex-col items-center space-y-2">
        {chatHistory.map((msg, idx) => (
            <div 
              key={msg.timestamp + idx} 
              className={`px-4 py-2 rounded-2xl max-w-[90%] shadow-lg text-sm border-2 transition-all animate-[fadeIn_0.3s_ease-out]
                ${msg.sender === 'dog' 
                  ? 'bg-white border-pink-200 text-gray-700 rounded-bl-none' 
                  : 'bg-pink-400 border-pink-500 text-white rounded-br-none self-end hidden' // Hide user msgs to keep screen clean
                }`}
            >
              {msg.text}
            </div>
        ))}
        {isTyping && <div className="bg-white/80 px-3 py-1 rounded-full text-xs text-pink-400 animate-pulse">思考中...</div>}
      </div>

      {/* 3. Main Room Area (Dog Roaming Ground) */}
      <div className="flex-1 relative w-full h-full overflow-hidden">
         <DogAvatar 
           action={currentAction}
           animation={animation} 
           onClick={handlePetClick}
         />
         
         {/* Render Hearts */}
         {hearts.map(heart => (
           <div 
             key={heart.id} 
             className="heart-particle text-red-500"
             style={{ left: heart.x, top: heart.y }}
           >
             ❤️
           </div>
         ))}
      </div>

      {/* Tug Game Overlay */}
      <TugGame isActive={isPlayingGame} onComplete={endTugGame} />

      {/* 4. Controls (Fixed Bottom) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white/90 backdrop-blur-md rounded-3xl shadow-xl border border-white p-4 z-30">
        <div className="grid grid-cols-4 gap-2">
          {/* Feed */}
          <button 
            onClick={() => handleInteraction('Feed', '給你一個好吃的零食')}
            disabled={currentAction === DogAction.SLEEPING}
            className="flex flex-col items-center p-2 rounded-2xl active:bg-pink-100 transition-colors opacity-90 hover:opacity-100"
          >
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-xl shadow-sm">🥣</div>
            <span className="text-[10px] font-bold text-gray-600 mt-1">餵食</span>
          </button>

          {/* Play */}
          <button 
            onClick={startTugGame}
            disabled={currentAction === DogAction.SLEEPING}
            className="flex flex-col items-center p-2 rounded-2xl active:bg-pink-100 transition-colors opacity-90 hover:opacity-100"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl shadow-sm">🧸</div>
            <span className="text-[10px] font-bold text-gray-600 mt-1">玩耍</span>
          </button>

          {/* Trick */}
          <button 
            onClick={() => handleInteraction('Spin', '轉圈圈！')}
            disabled={currentAction === DogAction.SLEEPING}
            className="flex flex-col items-center p-2 rounded-2xl active:bg-pink-100 transition-colors opacity-90 hover:opacity-100"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-xl shadow-sm">🌀</div>
            <span className="text-[10px] font-bold text-gray-600 mt-1">特技</span>
          </button>

          {/* Sleep */}
          <button 
            onClick={() => handleInteraction(currentAction === DogAction.SLEEPING ? 'Wake Up' : 'Sleep')}
            className="flex flex-col items-center p-2 rounded-2xl active:bg-pink-100 transition-colors opacity-90 hover:opacity-100"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-sm transition-colors ${currentAction === DogAction.SLEEPING ? 'bg-indigo-500 text-white' : 'bg-gray-200'}`}>
              {currentAction === DogAction.SLEEPING ? '☀️' : '💤'}
            </div>
            <span className="text-[10px] font-bold text-gray-600 mt-1">{currentAction === DogAction.SLEEPING ? '叫醒' : '睡覺'}</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default App;
