import { useState, useRef, useEffect } from 'react';
import { Monitor, Server, Database, Zap, Globe, X, Link } from 'lucide-react';
import { cn } from '@/lib/utils';

type NodeType = 'client' | 'server' | 'database' | 'cache' | 'api';

interface Position {
  x: number;
  y: number;
}

interface DiagramNode {
  id: string;
  type: NodeType;
  title: string;
  position: Position;
  notes: string;
}

interface DiagramNodeComponentProps {
  node: DiagramNode;
  isSelected: boolean;
  isConnecting: boolean;
  onSelect: () => void;
  onPositionChange: (x: number, y: number) => void;
  onTitleChange: (title: string) => void;
  onDelete: () => void;
  onStartConnect: () => void;
}

const nodeIcons: Record<NodeType, React.ReactNode> = {
  client: <Monitor size={20} />,
  server: <Server size={20} />,
  database: <Database size={20} />,
  cache: <Zap size={20} />,
  api: <Globe size={20} />,
};

export const DiagramNodeComponent = ({
  node,
  isSelected,
  isConnecting,
  onSelect,
  onPositionChange,
  onTitleChange,
  onDelete,
  onStartConnect,
}: DiagramNodeComponentProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.title);
  const nodeRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing) return;
    e.preventDefault();
    
    const rect = nodeRef.current?.getBoundingClientRect();
    if (rect) {
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
    
    setIsDragging(true);
    onSelect();
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = nodeRef.current?.parentElement;
      if (!canvas) return;
      
      const canvasRect = canvas.getBoundingClientRect();
      const newX = e.clientX - canvasRect.left - dragOffset.current.x;
      const newY = e.clientY - canvasRect.top - dragOffset.current.y;
      
      const boundedX = Math.max(0, Math.min(newX, canvasRect.width - 140));
      const boundedY = Math.max(0, Math.min(newY, canvasRect.height - 80));
      
      onPositionChange(boundedX, boundedY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onPositionChange]);

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditValue(node.title);
    setIsEditing(true);
  };

  const saveTitle = () => {
    if (editValue.trim()) {
      onTitleChange(editValue.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveTitle();
    } else if (e.key === 'Escape') {
      setEditValue(node.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={nodeRef}
      className={cn(
        'diagram-node',
        `diagram-node-${node.type}`,
        isSelected && 'selected',
        isConnecting && 'ring-2 ring-accent ring-offset-1',
        isDragging && 'cursor-grabbing z-50'
      )}
      style={{
        left: node.position.x,
        top: node.position.y,
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      <div className="flex items-center gap-2 p-3 pb-2">
        <span className="text-foreground">
          {nodeIcons[node.type]}
        </span>
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-b border-foreground/30 outline-none text-sm font-medium px-1"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="flex-1 text-sm font-medium text-foreground truncate">
            {node.title}
          </span>
        )}
      </div>

      <div className="px-3 pb-2">
        <span className="text-xs font-mono text-muted-foreground uppercase">
          {node.type}
        </span>
      </div>

      {isSelected && !isEditing && (
        <div className="absolute -top-2 -right-2 flex gap-1 animate-fade-in">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStartConnect();
            }}
            className="p-1 rounded-full bg-accent text-accent-foreground shadow-md hover:scale-110 transition-transform"
            title="Connect to another node"
          >
            <Link size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 rounded-full bg-destructive text-destructive-foreground shadow-md hover:scale-110 transition-transform"
            title="Delete node"
          >
            <X size={12} />
          </button>
        </div>
      )}
    </div>
  );
};
