import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  ReactFlowProvider,
  OnConnect,
  NodeTypes,
  MarkerType,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import EditableBlockNode from './components/EditableBlockNode';
import Toolbox from './components/Toolbox';
import ContextMenu from './components/ContextMenu';
import Toolbar from './components/Toolbar';
import ValidationTooltip from './components/ValidationTooltip';
import { useUndoRedo } from './hooks/useUndoRedo';
import { 
  saveToLocalStorage, 
  loadFromLocalStorage, 
  exportToJSON, 
  exportToPNG, 
  exportToSVG,
  importFromJSON,
  WhiteboardState
} from './utils/exportUtils';

const nodeTypes: NodeTypes = {
  blockA: EditableBlockNode,
  blockB: EditableBlockNode,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

let nodeId = 0;

const WhiteboardContent: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    nodeId: string;
  } | null>(null);
  const [validationTooltip, setValidationTooltip] = useState<{
    message: string;
    x: number;
    y: number;
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [clipboard, setClipboard] = useState<Node[]>([]);
  
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { saveState, undo, redo, canUndo, canRedo } = useUndoRedo();
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  // Save state when nodes or edges change (with debounce)
  const saveStateTimeoutRef = useRef<NodeJS.Timeout>();
  useEffect(() => {
    if (saveStateTimeoutRef.current) {
      clearTimeout(saveStateTimeoutRef.current);
    }
    
    saveStateTimeoutRef.current = setTimeout(() => {
      if (nodes.length > 0 || edges.length > 0) {
        saveState(nodes, edges);
      }
    }, 500);

    return () => {
      if (saveStateTimeoutRef.current) {
        clearTimeout(saveStateTimeoutRef.current);
      }
    };
  }, [nodes, edges, saveState]);

  // Handle connections with validation (only A → B allowed)
  const onConnect: OnConnect = useCallback(
    (params: Connection) => {
      // Find source and target nodes
      const sourceNode = nodes.find(node => node.id === params.source);
      const targetNode = nodes.find(node => node.id === params.target);
      
      // Only allow Block A → Block B connections
      if (
        sourceNode?.data?.type === 'blockA' && 
        targetNode?.data?.type === 'blockB'
      ) {
        const newEdge = {
          ...params,
          animated: true,
          style: { stroke: '#987070', strokeWidth: 2 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#987070',
          },
        };
        setEdges((eds) => addEdge(newEdge, eds));
      } else {
        // Show validation tooltip
        setValidationTooltip({
          message: 'Invalid Connection: Only Block A → Block B is allowed',
          x: 400, // Center of screen approximately
          y: 200
        });
      }
    },
    [nodes, setEdges, setValidationTooltip]
  );

  // Handle drag over
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const data = event.dataTransfer.getData('application/reactflow');
      if (!data) return;

      const blockData = JSON.parse(data);
      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      
      if (!reactFlowBounds) return;

      const position = {
        x: event.clientX - reactFlowBounds.left - 60,
        y: event.clientY - reactFlowBounds.top - 20,
      };

      // Snap to grid if enabled
      if (showGrid) {
        const gridSize = 20;
        position.x = Math.round(position.x / gridSize) * gridSize;
        position.y = Math.round(position.y / gridSize) * gridSize;
      }

      const newNode: Node = {
        id: `${blockData.type}_${++nodeId}`,
        type: blockData.type,
        position,
        data: {
          label: blockData.label,
          type: blockData.type,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes, showGrid]
  );

  // Handle right-click context menu
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        nodeId: node.id,
      });
    },
    []
  );

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  const handleHelloWorld = useCallback(() => {
    alert('Hello World!');
  }, []);

  // File operations
  const handleSave = useCallback(() => {
    saveToLocalStorage(nodes, edges);
    // Show brief success message
    setValidationTooltip({
      message: '✅ Saved successfully!',
      x: 400,
      y: 100
    });
  }, [nodes, edges]);

  const handleLoad = useCallback(() => {
    const saved = loadFromLocalStorage();
    if (saved) {
      setNodes(saved.nodes);
      setEdges(saved.edges);
      setValidationTooltip({
        message: '✅ Loaded successfully!',
        x: 400,
        y: 100
      });
    } else {
      setValidationTooltip({
        message: '❌ No saved state found',
        x: 400,
        y: 100
      });
    }
  }, [setNodes, setEdges]);

  const handleExportJSON = useCallback(() => {
    exportToJSON(nodes, edges);
  }, [nodes, edges]);

  const handleExportPNG = useCallback(async () => {
    if (reactFlowWrapper.current) {
      await exportToPNG(reactFlowWrapper.current);
    }
  }, []);

  const handleExportSVG = useCallback(async () => {
    if (reactFlowWrapper.current) {
      await exportToSVG(reactFlowWrapper.current);
    }
  }, []);

  const handleImportJSON = useCallback(async (file: File) => {
    try {
      const state = await importFromJSON(file);
      setNodes(state.nodes);
      setEdges(state.edges);
      setValidationTooltip({
        message: '✅ Imported successfully!',
        x: 400,
        y: 100
      });
    } catch (error) {
      setValidationTooltip({
        message: '❌ Failed to import file',
        x: 400,
        y: 100
      });
    }
  }, [setNodes, setEdges]);

  // Copy/Paste functionality
  const handleCopy = useCallback(() => {
    const selectedNodes = nodes.filter(node => node.selected);
    setClipboard(selectedNodes);
    if (selectedNodes.length > 0) {
      setValidationTooltip({
        message: `✅ Copied ${selectedNodes.length} node(s)`,
        x: 400,
        y: 100
      });
    }
  }, [nodes]);

  const handlePaste = useCallback(() => {
    if (clipboard.length === 0) return;
    
    const newNodes = clipboard.map(node => ({
      ...node,
      id: `${node.data.type}_${++nodeId}`,
      position: {
        x: node.position.x + 50,
        y: node.position.y + 50
      },
      selected: false
    }));
    
    setNodes(nds => [...nds, ...newNodes]);
    setValidationTooltip({
      message: `✅ Pasted ${newNodes.length} node(s)`,
      x: 400,
      y: 100
    });
  }, [clipboard, setNodes]);

  // Undo/Redo handlers
  const handleUndo = useCallback(() => {
    const undoState = undo();
    if (undoState) {
      setNodes(undoState.nodes);
      setEdges(undoState.edges);
    }
  }, [undo, setNodes, setEdges]);

  const handleRedo = useCallback(() => {
    const redoState = redo();
    if (redoState) {
      setNodes(redoState.nodes);
      setEdges(redoState.edges);
    }
  }, [redo, setNodes, setEdges]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Delete selected nodes/edges
      if (event.key === 'Delete') {
        setNodes((nds) => nds.filter((node) => !node.selected));
        setEdges((eds) => eds.filter((edge) => !edge.selected));
      }
      
      // Undo/Redo
      if (event.ctrlKey || event.metaKey) {
        if (event.key === 's' || event.key === 'S') {
          event.preventDefault();
          handleSave();
        } else if (event.key === 'c' || event.key === 'C') {
          event.preventDefault();
          handleCopy();
        } else if (event.key === 'v' || event.key === 'V') {
          event.preventDefault();
          handlePaste();
        } else if (event.shiftKey && (event.key === 'Z' || event.key === 'z')) {
          event.preventDefault();
          handleRedo();
        } else if (event.key === 'z' || event.key === 'Z') {
          event.preventDefault();
          handleUndo();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setNodes, setEdges, handleSave, handleCopy, handlePaste, handleUndo, handleRedo]);

  return (
    <>
      <div className="h-screen flex" style={{ backgroundColor: '#F1E5D1' }}>
        <div className="flex-1 relative">
          <div ref={reactFlowWrapper} className="h-full">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onNodeContextMenu={onNodeContextMenu}
              nodeTypes={nodeTypes}
              fitView
              snapToGrid={showGrid}
              snapGrid={[20, 20]}
              style={{ backgroundColor: '#F1E5D1' }}
              defaultEdgeOptions={{
                style: { stroke: '#987070', strokeWidth: 2 },
                markerEnd: {
                  type: MarkerType.ArrowClosed,
                  color: '#987070',
                },
              }}
            >
              <Background 
                variant={BackgroundVariant.Dots} 
                gap={20} 
                size={1}
                color="#DBB5B5"
                style={{ opacity: showGrid ? 0.5 : 0 }}
              />
              <Controls 
                style={{ 
                  backgroundColor: '#F1E5D1',
                  border: '1px solid #DBB5B5'
                }}
              />
              <MiniMap 
                style={{ 
                  backgroundColor: '#F1E5D1',
                  border: '1px solid #DBB5B5'
                }}
                nodeColor="#987070"
                maskColor="rgba(241, 229, 209, 0.8)"
              />
            </ReactFlow>
          </div>
          
          <Toolbar
            onSave={handleSave}
            onLoad={handleLoad}
            onExportPNG={handleExportPNG}
            onExportSVG={handleExportSVG}
            onExportJSON={handleExportJSON}
            onImportJSON={handleImportJSON}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onToggleGrid={() => setShowGrid(!showGrid)}
            onCopy={handleCopy}
            onPaste={handlePaste}
            canUndo={canUndo}
            canRedo={canRedo}
            showGrid={showGrid}
          />
          
          {contextMenu && (
            <ContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              onClose={closeContextMenu}
              onHelloWorld={handleHelloWorld}
            />
          )}
          
          {validationTooltip && (
            <ValidationTooltip
              message={validationTooltip.message}
              x={validationTooltip.x}
              y={validationTooltip.y}
              onClose={() => setValidationTooltip(null)}
            />
          )}
        </div>
        
        <Toolbox 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
      </div>
    </>
  );
};

const App: React.FC = () => {
  return (
    <ReactFlowProvider>
      <WhiteboardContent />
    </ReactFlowProvider>
  );
};

export default App;