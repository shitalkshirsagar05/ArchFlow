import { Node, Edge } from '@xyflow/react';
import { toPng, toSvg } from 'html-to-image';

export interface WhiteboardState {
  nodes: Node[];
  edges: Edge[];
  timestamp: string;
  version: string;
}

export const saveToLocalStorage = (nodes: Node[], edges: Edge[]) => {
  const state: WhiteboardState = {
    nodes,
    edges,
    timestamp: new Date().toISOString(),
    version: '1.0'
  };
  localStorage.setItem('whiteboard-state', JSON.stringify(state));
};

export const loadFromLocalStorage = (): WhiteboardState | null => {
  const saved = localStorage.getItem('whiteboard-state');
  if (!saved) return null;
  
  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error('Failed to parse saved state:', error);
    return null;
  }
};

export const exportToJSON = (nodes: Node[], edges: Edge[]) => {
  const state: WhiteboardState = {
    nodes,
    edges,
    timestamp: new Date().toISOString(),
    version: '1.0'
  };
  
  const dataStr = JSON.stringify(state, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `whiteboard-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  
  URL.revokeObjectURL(url);
};

export const exportToPNG = async (elementRef: HTMLElement) => {
  try {
    const dataUrl = await toPng(elementRef, {
      backgroundColor: '#F1E5D1',
      width: elementRef.offsetWidth,
      height: elementRef.offsetHeight,
    });
    
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `whiteboard-${new Date().toISOString().split('T')[0]}.png`;
    link.click();
  } catch (error) {
    console.error('Failed to export PNG:', error);
  }
};

export const exportToSVG = async (elementRef: HTMLElement) => {
  try {
    const dataUrl = await toSvg(elementRef, {
      backgroundColor: '#F1E5D1',
      width: elementRef.offsetWidth,
      height: elementRef.offsetHeight,
    });
    
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `whiteboard-${new Date().toISOString().split('T')[0]}.svg`;
    link.click();
  } catch (error) {
    console.error('Failed to export SVG:', error);
  }
};

export const importFromJSON = (file: File): Promise<WhiteboardState> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result as string;
        const state = JSON.parse(result);
        resolve(state);
      } catch (error) {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};