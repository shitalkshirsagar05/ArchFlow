import React from 'react';

interface DraggableBlockProps {
  id: string;
  type: 'blockA' | 'blockB';
  label: string;
}

const DraggableBlock: React.FC<DraggableBlockProps> = ({ id, type, label }) => {
  const isBlockA = type === 'blockA';

  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ id, type, label }));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 shadow-md cursor-grab active:cursor-grabbing min-w-[120px] text-center font-medium transition-all duration-200 hover:shadow-lg hover:scale-105 ${
        isBlockA
          ? 'border-[#C39898] text-black hover:opacity-80'
          : 'border-[#987070] text-black hover:opacity-80'
      }`}
      style={{
        backgroundColor: isBlockA ? '#987070' : '#C39898'
      }}
      draggable
      onDragStart={onDragStart}
    >
      {label}
    </div>
  );
};

export default DraggableBlock;