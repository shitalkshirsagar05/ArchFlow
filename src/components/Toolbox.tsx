import React from 'react';
import { Search } from 'lucide-react';
import DraggableBlock from './DraggableBlock';
import abImage from '/Assets/AB.png';

const blocksData = [
  { id: "1", type: "blockA" as const, label: "Block A" },
  { id: "2", type: "blockB" as const, label: "Block B" }
];

interface ToolboxProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

const Toolbox: React.FC<ToolboxProps> = ({ searchTerm, onSearchChange }) => {
  const filteredBlocks = blocksData.filter(block =>
    block.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-64 border-l p-4 flex flex-col gap-4" style={{ backgroundColor: '#F1E5D1', borderColor: '#DBB5B5' }}>
      {/* Logo and Title Row */}
      <div className="flex items-center gap-3 mb-4">
        <img 
          src={abImage} 
          alt="AB Logo" 
          className="w-8 h-8 object-contain"
          onError={(e) => {
            console.error('Image failed to load:', e);
            console.log('Attempted to load from:', abImage);
          }}
          onLoad={() => console.log('Image loaded successfully!')}
        />
        <h2 className="text-lg font-semibold text-black">ArchFlow</h2>
      </div>
      
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-4 h-4" />
        <input
          type="text"
          placeholder="Search blocks..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-3 py-2 rounded-lg border text-sm text-black placeholder-gray-500"
          style={{ 
            backgroundColor: '#F1E5D1', 
            borderColor: '#DBB5B5'
          }}
        />
      </div>
      
      <div className="flex flex-col gap-3">
        {filteredBlocks.map((block) => (
          <DraggableBlock
            key={block.id}
            id={block.id}
            type={block.type}
            label={block.label}
          />
        ))}
        {filteredBlocks.length === 0 && (
          <div className="text-center text-black text-sm py-4">
            No blocks found
          </div>
        )}
      </div>
      
      <div className="mt-6 p-3 rounded-lg border" style={{ backgroundColor: '#DBB5B5', borderColor: '#C39898' }}>
        <h3 className="text-sm font-medium text-black mb-1">Connection Rules</h3>
        <p className="text-xs text-black">
          Only Block A → Block B connections are allowed
        </p>
      </div>
      
      <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: '#DBB5B5' }}>
        <h3 className="text-sm font-medium text-black mb-1">Controls</h3>
        <div className="text-xs text-black space-y-1">
          <div>• Double-click blocks to edit labels</div>
          <div>• Right-click blocks for menu</div>
          <div>• Delete key to remove selected</div>
          <div>• Ctrl+Z to undo</div>
          <div>• Ctrl+Shift+Z to redo</div>
          <div>• Ctrl+C/V to copy/paste</div>
          <div>• Ctrl+S to save</div>
        </div>
      </div>
    </div>
  );
};

export default Toolbox;