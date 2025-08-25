import React, { useRef } from 'react';
import { 
  Save, 
  FolderOpen, 
  Download, 
  Image, 
  FileText, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  RotateCw,
  Grid3X3,
  Copy,
  Clipboard
} from 'lucide-react';

interface ToolbarProps {
  onSave: () => void;
  onLoad: () => void;
  onExportPNG: () => void;
  onExportSVG: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleGrid: () => void;
  onCopy: () => void;
  onPaste: () => void;
  canUndo: boolean;
  canRedo: boolean;
  showGrid: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({
  onSave,
  onLoad,
  onExportPNG,
  onExportSVG,
  onExportJSON,
  onImportJSON,
  onZoomIn,
  onZoomOut,
  onUndo,
  onRedo,
  onToggleGrid,
  onCopy,
  onPaste,
  canUndo,
  canRedo,
  showGrid
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportJSON(file);
      event.target.value = ''; // Reset input
    }
  };

  const ToolbarButton: React.FC<{
    onClick: () => void;
    disabled?: boolean;
    title: string;
    children: React.ReactNode;
    active?: boolean;
  }> = ({ onClick, disabled = false, title, children, active = false }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-2 rounded-lg border transition-all duration-200 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
        active 
          ? 'border-[#987070] text-black shadow-md' 
          : 'border-[#DBB5B5] text-black hover:border-[#987070]'
      }`}
      style={{
        backgroundColor: active ? '#DBB5B5' : '#F1E5D1'
      }}
    >
      {children}
    </button>
  );

  return (
    <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2 p-3 rounded-lg border shadow-lg"
         style={{ backgroundColor: '#F1E5D1', borderColor: '#DBB5B5' }}>
      
      {/* File Operations */}
      <div className="flex gap-1">
        <ToolbarButton onClick={onSave} title="Save to localStorage (Ctrl+S)">
          <Save size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onLoad} title="Load from localStorage">
          <FolderOpen size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={handleImportClick} title="Import JSON file">
          <FileText size={16} />
        </ToolbarButton>
      </div>

      <div className="w-px h-8 mx-1" style={{ backgroundColor: '#DBB5B5' }} />

      {/* Export Operations */}
      <div className="flex gap-1">
        <ToolbarButton onClick={onExportPNG} title="Export as PNG">
          <Image size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onExportSVG} title="Export as SVG">
          <Download size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onExportJSON} title="Export as JSON">
          <FileText size={16} />
        </ToolbarButton>
      </div>

      <div className="w-px h-8 mx-1" style={{ backgroundColor: '#DBB5B5' }} />

      {/* View Controls */}
      <div className="flex gap-1">
        <ToolbarButton onClick={onZoomIn} title="Zoom In">
          <ZoomIn size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onZoomOut} title="Zoom Out">
          <ZoomOut size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onToggleGrid} title="Toggle Grid" active={showGrid}>
          <Grid3X3 size={16} />
        </ToolbarButton>
      </div>

      <div className="w-px h-8 mx-1" style={{ backgroundColor: '#DBB5B5' }} />

      {/* Edit Operations */}
      <div className="flex gap-1">
        <ToolbarButton onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <RotateCcw size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
          <RotateCw size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onCopy} title="Copy (Ctrl+C)">
          <Copy size={16} />
        </ToolbarButton>
        <ToolbarButton onClick={onPaste} title="Paste (Ctrl+V)">
          <Clipboard size={16} />
        </ToolbarButton>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

export default Toolbar;