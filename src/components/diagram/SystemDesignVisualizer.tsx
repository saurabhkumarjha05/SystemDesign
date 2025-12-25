import { useRef, useEffect, useState } from 'react';
import html2canvas from 'html2canvas';
import { Sidebar } from './Sidebar';
import { DiagramNodeComponent } from './DiagramNodeComponent';
import { ConnectionLine } from './ConnectionLine';
import { NotesPanel } from './NotesPanel';
import { TopNavbar, ToolType } from './TopNavbar';
import { ShapeComponent } from './ShapeComponent';
import { TextComponent } from './TextComponent';
import { Footer } from './Footer';
import { useDiagramStore } from '@/hooks/useDiagramStore';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type NodeType = 'client' | 'server' | 'database' | 'cache' | 'api';

export const SystemDesignVisualizer = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [currentTool, setCurrentTool] = useState<ToolType>('select');
  
  const {
    nodes,
    connections,
    shapes,
    texts,
    selectedNodeId,
    selectedNode,
    selectedShapeId,
    selectedTextId,
    connectingFrom,
    setSelectedNodeId,
    setSelectedShapeId,
    setSelectedTextId,
    setConnectingFrom,
    clearAllSelections,
    addNode,
    updateNodePosition,
    updateNodeTitle,
    updateNodeNotes,
    deleteNode,
    addConnection,
    updateConnectionLabel,
    deleteConnection,
    addShape,
    updateShapePosition,
    updateShapeSize,
    deleteShape,
    addText,
    updateTextPosition,
    updateTextContent,
    updateTextStyle,
    deleteText,
    clearDiagram,
    manualSave,
  } = useDiagramStore();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConnectingFrom(null);
        clearAllSelections();
        setCurrentTool('select');
      }
      if (e.key === 'Delete') {
        if (selectedNodeId) {
          deleteNode(selectedNodeId);
          toast.success('Node deleted');
        } else if (selectedShapeId) {
          deleteShape(selectedShapeId);
          toast.success('Shape deleted');
        } else if (selectedTextId) {
          deleteText(selectedTextId);
          toast.success('Text deleted');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, selectedShapeId, selectedTextId, deleteNode, deleteShape, deleteText, setConnectingFrom, clearAllSelections]);

  const handleAddNode = (type: NodeType) => {
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    const position = canvasRect
      ? {
          x: canvasRect.width / 2 - 70 + (Math.random() - 0.5) * 100,
          y: canvasRect.height / 2 - 40 + (Math.random() - 0.5) * 100,
        }
      : undefined;

    addNode(type, position);
    toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} added`);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    
    if (target === e.currentTarget || target.tagName === 'svg') {
      // If using a tool, create the element at click position
      if (currentTool !== 'select' && currentTool !== 'arrow' && canvasRect) {
        const clickX = e.clientX - canvasRect.left;
        const clickY = e.clientY - canvasRect.top;
        
        switch (currentTool) {
          case 'rectangle':
            addShape('rectangle', { x: clickX - 50, y: clickY - 40 });
            toast.success('Rectangle added');
            break;
          case 'circle':
            addShape('circle', { x: clickX - 40, y: clickY - 40 });
            toast.success('Circle added');
            break;
          case 'line':
            addShape('line', { x: clickX - 75, y: clickY - 2 });
            toast.success('Line added');
            break;
          case 'text':
            addText({ x: clickX - 10, y: clickY - 10 });
            toast.success('Text added - start typing!');
            break;
        }
        // Reset tool to select after creating element (except for text which auto-focuses)
        if (currentTool !== 'text') {
          setCurrentTool('select');
        } else {
          // For text, reset tool after a brief delay to allow edit mode to activate
          setTimeout(() => setCurrentTool('select'), 100);
        }
      } else {
        clearAllSelections();
        setConnectingFrom(null);
      }
    }
  };

  const handleNodeSelect = (nodeId: string) => {
    if (connectingFrom && connectingFrom !== nodeId) {
      addConnection(connectingFrom, nodeId, 'HTTP');
      setConnectingFrom(null);
      toast.success('Connection created');
    } else {
      setSelectedNodeId(nodeId);
      setSelectedShapeId(null);
      setSelectedTextId(null);
    }
  };

  const handleStartConnect = (nodeId: string) => {
    setConnectingFrom(nodeId);
    toast.info('Click another node to connect');
  };

  const handleExport = async () => {
    if (!canvasRef.current) return;

    try {
      // Hide notes panel during export
      const notesPanel = canvasRef.current.querySelector('[data-notes-panel]');
      if (notesPanel) (notesPanel as HTMLElement).style.display = 'none';

      const canvas = await html2canvas(canvasRef.current, {
        backgroundColor: '#f5f7fa',
        scale: 2,
        useCORS: true,
      });

      if (notesPanel) (notesPanel as HTMLElement).style.display = '';

      const link = document.createElement('a');
      link.download = 'system-design.png';
      link.href = canvas.toDataURL('image/png');
      link.click();

      toast.success('Diagram exported as PNG');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export diagram');
    }
  };

  const handleSave = () => {
    manualSave();
    toast.success('Diagram saved');
  };

  const handleClear = () => {
    if (nodes.length === 0 && shapes.length === 0 && texts.length === 0) {
      toast.info('Canvas is already empty');
      return;
    }
    clearDiagram();
    toast.success('Canvas cleared');
  };

  const handleToolChange = (tool: ToolType) => {
    setCurrentTool(tool);
    if (tool !== 'select') {
      toast.info(`${tool.charAt(0).toUpperCase() + tool.slice(1)} tool selected - click on canvas to add`);
    }
  };

  // Get cursor style based on current tool
  const getCursorStyle = () => {
    switch (currentTool) {
      case 'text':
        return 'cursor-text';
      case 'rectangle':
      case 'circle':
      case 'line':
        return 'cursor-crosshair';
      case 'arrow':
        return 'cursor-pointer';
      default:
        return 'cursor-default';
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-background">
      {/* Top Navbar */}
      <TopNavbar
        onSave={handleSave}
        onExport={handleExport}
        onClear={handleClear}
        currentTool={currentTool}
        onToolChange={handleToolChange}
      />

      {/* Main Content */}
      <div className="flex flex-1 pt-14 pb-10">
        {/* Sidebar */}
        <Sidebar
          onAddNode={handleAddNode}
          onClear={handleClear}
          onExport={handleExport}
        />

        {/* Canvas */}
        <div
          ref={canvasRef}
          className={cn(
            "canvas-container flex-1 h-full relative",
            getCursorStyle()
          )}
          onClick={handleCanvasClick}
        >
          {/* Connection Lines SVG */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 1 }}
          >
            <g style={{ pointerEvents: 'auto' }}>
              {connections.map((connection) => {
                const fromNode = nodes.find((n) => n.id === connection.from);
                const toNode = nodes.find((n) => n.id === connection.to);
                
                if (!fromNode || !toNode) return null;

                return (
                  <ConnectionLine
                    key={connection.id}
                    connection={connection}
                    fromNode={fromNode}
                    toNode={toNode}
                    onLabelChange={(label) => updateConnectionLabel(connection.id, label)}
                    onDelete={() => {
                      deleteConnection(connection.id);
                      toast.success('Connection deleted');
                    }}
                  />
                );
              })}
            </g>
          </svg>

          {/* Shapes */}
          {shapes.map((shape) => (
            <ShapeComponent
              key={shape.id}
              shape={shape}
              isSelected={selectedShapeId === shape.id}
              onSelect={() => {
                setSelectedShapeId(shape.id);
                setSelectedNodeId(null);
                setSelectedTextId(null);
              }}
              onPositionChange={(x, y) => updateShapePosition(shape.id, x, y)}
              onSizeChange={(width, height) => updateShapeSize(shape.id, width, height)}
              onDelete={() => {
                deleteShape(shape.id);
                toast.success('Shape deleted');
              }}
            />
          ))}

          {/* Text Elements */}
          {texts.map((text) => (
            <TextComponent
              key={text.id}
              text={text}
              isSelected={selectedTextId === text.id}
              onSelect={() => {
                setSelectedTextId(text.id);
                setSelectedNodeId(null);
                setSelectedShapeId(null);
              }}
              onPositionChange={(x, y) => updateTextPosition(text.id, x, y)}
              onContentChange={(content) => updateTextContent(text.id, content)}
              onStyleChange={(updates) => updateTextStyle(text.id, updates)}
              onDelete={() => {
                deleteText(text.id);
                toast.success('Text deleted');
              }}
              onEditComplete={() => {
                // Keep text selected after editing, just exit edit mode
              }}
            />
          ))}

          {/* Diagram Nodes */}
          {nodes.map((node) => (
            <DiagramNodeComponent
              key={node.id}
              node={node}
              isSelected={selectedNodeId === node.id}
              isConnecting={connectingFrom === node.id}
              onSelect={() => handleNodeSelect(node.id)}
              onPositionChange={(x, y) => updateNodePosition(node.id, { x, y })}
              onTitleChange={(title) => updateNodeTitle(node.id, title)}
              onDelete={() => {
                deleteNode(node.id);
                toast.success('Node deleted');
              }}
              onStartConnect={() => handleStartConnect(node.id)}
            />
          ))}

          {/* Notes Panel */}
          {selectedNode && (
            <div data-notes-panel>
              <NotesPanel
                node={selectedNode}
                onNotesChange={(notes) => {
                  if (selectedNodeId) {
                    updateNodeNotes(selectedNodeId, notes);
                  }
                }}
                onClose={() => setSelectedNodeId(null)}
              />
            </div>
          )}

          {/* Empty State */}
          {nodes.length === 0 && shapes.length === 0 && texts.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-muted flex items-center justify-center">
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-muted-foreground"
                  >
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <path d="M14 17h7M17.5 14v7" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  Start designing your system
                </h2>
                <p className="text-muted-foreground text-sm">
                  Click on components in the sidebar to add them to the canvas.
                  Use the Tools menu for shapes and text.
                </p>
              </div>
            </div>
          )}

          {/* Connecting Mode Indicator */}
          {connectingFrom && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-accent text-accent-foreground rounded-full text-sm font-medium shadow-lg animate-fade-in">
              Click a node to connect • Press Escape to cancel
            </div>
          )}

          {/* Tool Mode Indicator */}
          {currentTool !== 'select' && currentTool !== 'arrow' && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium shadow-lg animate-fade-in">
              Click on canvas to add {currentTool} • Press Escape to cancel
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};
