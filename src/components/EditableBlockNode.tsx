import React, { useState, useCallback } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from '@xyflow/react';

interface BlockNodeData {
  label: string;
  type: 'blockA' | 'blockB';
}

const EditableBlockNode: React.FC<NodeProps<BlockNodeData>> = ({ 
  data, 
  selected,
  id,
  xPos,
  yPos
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);
  const isBlockA = data.type === 'blockA';

  const handleDoubleClick = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    // Update the node data
    data.label = label;
  }, [label, data]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e as any);
    } else if (e.key === 'Escape') {
      setLabel(data.label);
      setIsEditing(false);
    }
  }, [handleSubmit, data.label]);

  return (
    <>
      <NodeResizer
        color="#987070"
        isVisible={selected}
        minWidth={100}
        minHeight={50}
      />
      <div
        className={`px-4 py-3 rounded-lg border-2 shadow-lg min-w-[120px] text-center font-medium transition-all duration-200 hover:shadow-xl ${
          isBlockA
            ? 'border-[#C39898] text-black hover:opacity-80'
            : 'border-[#987070] text-black hover:opacity-80'
        }`}
        style={{
          backgroundColor: isBlockA ? '#987070' : '#C39898'
        }}
        onDoubleClick={handleDoubleClick}
      >
        {/* Source handle - only for Block A */}
        {isBlockA && (
          <Handle
            type="source"
            position={Position.Right}
            className="w-3 h-3 border-2 border-white"
            style={{ backgroundColor: '#987070' }}
          />
        )}
        
        {/* Target handle - only for Block B */}
        {!isBlockA && (
          <Handle
            type="target"
            position={Position.Left}
            className="w-3 h-3 border-2 border-white"
            style={{ backgroundColor: '#C39898' }}
          />
        )}
        
        <div className="text-sm">
          {isEditing ? (
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                onBlur={handleSubmit}
                onKeyDown={handleKeyDown}
                className="bg-transparent border-none outline-none text-center w-full"
                autoFocus
              />
            </form>
          ) : (
            <span title="Double-click to edit">{label}</span>
          )}
        </div>
      </div>
    </>
  );
};

export default EditableBlockNode;