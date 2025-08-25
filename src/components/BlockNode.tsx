import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

interface BlockNodeData {
  label: string;
  type: 'blockA' | 'blockB';
}

const BlockNode: React.FC<NodeProps<BlockNodeData>> = ({ data }) => {
  const isBlockA = data.type === 'blockA';
  
  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 shadow-lg min-w-[120px] text-center font-medium transition-all duration-200 hover:shadow-xl ${
        isBlockA
          ? 'border-[#C39898] text-black hover:opacity-80'
          : 'border-[#987070] text-black hover:opacity-80'
      }`}
      style={{
        backgroundColor: isBlockA ? '#987070' : '#C39898'
      }}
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
      
      <div className="text-sm">{data.label}</div>
    </div>
  );
};

export default BlockNode;