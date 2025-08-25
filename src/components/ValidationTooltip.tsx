import React, { useEffect, useState } from 'react';

interface ValidationTooltipProps {
  message: string;
  x: number;
  y: number;
  onClose: () => void;
}

const ValidationTooltip: React.FC<ValidationTooltipProps> = ({ 
  message, 
  x, 
  y, 
  onClose 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Allow fade out animation
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed z-50 px-3 py-2 rounded-lg shadow-lg border text-sm font-medium transition-all duration-300 ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
      style={{
        left: x,
        top: y,
        backgroundColor: '#DBB5B5',
        borderColor: '#987070',
        color: '#000000'
      }}
    >
      <div className="flex items-center gap-2">
        <span className="text-red-600">❌</span>
        {message}
      </div>
    </div>
  );
};

export default ValidationTooltip;