import { useState, useRef, useEffect } from 'react';
import { X, Move } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ShapeType = 'rectangle' | 'circle' | 'line';

export interface Shape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
}

interface ShapeComponentProps {
  shape: Shape;
  isSelected: boolean;
  onSelect: () => void;
  onPositionChange: (x: number, y: number) => void;
  onSizeChange: (width: number, height: number) => void;
  onDelete: () => void;
}

export const ShapeComponent = ({
  shape,
  isSelected,
  onSelect,
  onPositionChange,
  onSizeChange,
  onDelete,
}: ShapeComponentProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const shapeRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ width: 0, height: 0, x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const rect = shapeRef.current?.getBoundingClientRect();
    if (rect) {
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
    
    setIsDragging(true);
    onSelect();
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    resizeStart.current = {
      width: shape.width,
      height: shape.height,
      x: e.clientX,
      y: e.clientY,
    };
    
    setIsResizing(true);
    onSelect();
  };

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const canvas = shapeRef.current?.parentElement;
        if (!canvas) return;
        
        const canvasRect = canvas.getBoundingClientRect();
        const newX = e.clientX - canvasRect.left - dragOffset.current.x;
        const newY = e.clientY - canvasRect.top - dragOffset.current.y;
        
        onPositionChange(Math.max(0, newX), Math.max(0, newY));
      }
      
      if (isResizing) {
        const deltaX = e.clientX - resizeStart.current.x;
        const deltaY = e.clientY - resizeStart.current.y;
        
        const newWidth = Math.max(20, resizeStart.current.width + deltaX);
        const newHeight = Math.max(20, resizeStart.current.height + deltaY);
        
        onSizeChange(newWidth, newHeight);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, onPositionChange, onSizeChange]);

  if (shape.type === 'line') {
    return (
      <div
        ref={shapeRef}
        className={cn(
          "absolute cursor-move",
          isSelected && "z-40"
        )}
        style={{
          left: shape.x,
          top: shape.y,
          width: shape.width,
          height: Math.max(shape.strokeWidth + 10, 20),
        }}
        onMouseDown={handleMouseDown}
      >
        <svg width="100%" height="100%" className="overflow-visible">
          <line
            x1={0}
            y1={shape.height / 2}
            x2={shape.width}
            y2={shape.height / 2}
            stroke={shape.color}
            strokeWidth={shape.strokeWidth}
            className="transition-all duration-150"
          />
        </svg>
        
        {isSelected && (
          <>
            <div className="absolute -top-2 -right-2 flex gap-1 animate-fade-in z-50">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="p-1 rounded-full bg-destructive text-destructive-foreground shadow-md hover:scale-110 transition-transform"
              >
                <X size={12} />
              </button>
            </div>
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full cursor-ew-resize shadow-md"
              onMouseDown={handleResizeStart}
            />
          </>
        )}
      </div>
    );
  }

  return (
    <div
      ref={shapeRef}
      className={cn(
        "absolute cursor-move transition-shadow duration-200",
        isSelected && "ring-2 ring-primary ring-offset-2 z-40",
        isDragging && "cursor-grabbing z-50"
      )}
      style={{
        left: shape.x,
        top: shape.y,
        width: shape.width,
        height: shape.height,
      }}
      onMouseDown={handleMouseDown}
    >
      {shape.type === 'rectangle' && (
        <div
          className="w-full h-full border-2 rounded-md transition-all duration-150"
          style={{
            borderColor: shape.color,
            backgroundColor: `${shape.color}20`,
            borderWidth: shape.strokeWidth,
          }}
        />
      )}
      
      {shape.type === 'circle' && (
        <div
          className="w-full h-full border-2 rounded-full transition-all duration-150"
          style={{
            borderColor: shape.color,
            backgroundColor: `${shape.color}20`,
            borderWidth: shape.strokeWidth,
          }}
        />
      )}

      {isSelected && (
        <>
          <div className="absolute -top-2 -right-2 flex gap-1 animate-fade-in z-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 rounded-full bg-destructive text-destructive-foreground shadow-md hover:scale-110 transition-transform"
            >
              <X size={12} />
            </button>
          </div>
          
          {/* Resize handle */}
          <div
            className="absolute -right-1.5 -bottom-1.5 w-3 h-3 bg-primary rounded-full cursor-se-resize shadow-md"
            onMouseDown={handleResizeStart}
          />
        </>
      )}
    </div>
  );
};
