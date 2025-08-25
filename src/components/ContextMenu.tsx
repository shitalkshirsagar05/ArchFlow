import React from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onHelloWorld: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onClose, onHelloWorld }) => {
  return (
    <>
      {/* Backdrop to close menu when clicking outside */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      
      {/* Context menu */}
      <div
        className="fixed z-50 rounded-lg shadow-lg border py-1 min-w-[120px]"
        style={{ 
          backgroundColor: '#F1E5D1',
          borderColor: '#DBB5B5'
        }}
        style={{ left: x, top: y }}
      >
        <button
          className="w-full px-4 py-2 text-left text-sm text-black transition-colors duration-150"
          style={{ 
            '&:hover': { backgroundColor: '#DBB5B5' }
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#DBB5B5'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          onClick={() => {
            onHelloWorld();
            onClose();
          }}
        >
          Hello World
        </button>
      </div>
    </>
  );
};

export default ContextMenu;