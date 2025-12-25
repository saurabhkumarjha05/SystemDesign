import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Bold, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TextElement {
  id: string;
  x: number;
  y: number;
  content: string;
  fontSize: number;
  isBold: boolean;
  color: string;
  isNew?: boolean; // Flag to auto-enter edit mode for newly created text
}

interface TextComponentProps {
  text: TextElement;
  isSelected: boolean;
  onSelect: () => void;
  onPositionChange: (x: number, y: number) => void;
  onContentChange: (content: string) => void;
  onStyleChange: (updates: Partial<TextElement>) => void;
  onDelete: () => void;
  onEditComplete?: () => void; // Called when editing is finished
}

const fontSizes = [12, 14, 16, 18, 20, 24, 28, 32, 40];
const colors = ['#374151', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const TextComponent = ({
  text,
  isSelected,
  onSelect,
  onPositionChange,
  onContentChange,
  onStyleChange,
  onDelete,
  onEditComplete,
}: TextComponentProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showStylePanel, setShowStylePanel] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const hasInitialized = useRef(false);

  // Auto-enter edit mode for newly created text elements
  useEffect(() => {
    if (text.isNew && !hasInitialized.current) {
      hasInitialized.current = true;
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        setIsEditing(true);
        // Clear the isNew flag
        onStyleChange({ isNew: false });
      }, 50);
    }
  }, [text.isNew, onStyleChange]);

  // Focus textarea when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      // Select all text for easy replacement
      inputRef.current.select();
    }
  }, [isEditing]);

  // Handle clicks outside to exit edit mode
  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Check if click is outside this text component
      if (textRef.current && !textRef.current.contains(target)) {
        exitEditMode();
      }
    };

    // Delay adding listener to avoid immediate trigger
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isEditing]);

  // Exit edit mode and save content
  const exitEditMode = useCallback(() => {
    setIsEditing(false);
    setShowStylePanel(false);
    onEditComplete?.();
  }, [onEditComplete]);

  // Handle mouse down for dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    // Don't start drag if we're editing or clicking on buttons
    if (isEditing) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const rect = textRef.current?.getBoundingClientRect();
    if (rect) {
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
    
    setIsDragging(true);
    onSelect();
  };

  // Dragging effect
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = textRef.current?.parentElement;
      if (!canvas) return;
      
      const canvasRect = canvas.getBoundingClientRect();
      const newX = e.clientX - canvasRect.left - dragOffset.current.x;
      const newY = e.clientY - canvasRect.top - dragOffset.current.y;
      
      onPositionChange(Math.max(0, newX), Math.max(0, newY));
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

  // Handle click to enter edit mode (single click when selected)
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isSelected) {
      onSelect();
    } else if (!isEditing) {
      // Already selected, enter edit mode on click
      setIsEditing(true);
    }
  };

  // Handle double click to always enter edit mode
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    onSelect();
  };

  // Handle content change
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onContentChange(e.target.value);
  };

  // Handle keyboard events in textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Escape exits edit mode
    if (e.key === 'Escape') {
      e.preventDefault();
      exitEditMode();
    }
    // Prevent delete key from bubbling up (so it doesn't delete the text element)
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.stopPropagation();
    }
  };

  // Toggle style panel
  const toggleStylePanel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowStylePanel(!showStylePanel);
  };

  return (
    <div
      ref={textRef}
      className={cn(
        "absolute select-none min-w-[60px] transition-all duration-150",
        isSelected && "z-40",
        isDragging && "z-50",
        !isEditing && "cursor-move",
        isEditing && "cursor-text"
      )}
      style={{
        left: text.x,
        top: text.y,
      }}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* Text Content - Either editing textarea or display text */}
      {isEditing ? (
        <textarea
          ref={inputRef}
          value={text.content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          placeholder="Type here..."
          className={cn(
            "min-w-[120px] min-h-[40px] p-2 rounded-md resize",
            "bg-card border-2 border-primary outline-none",
            "text-foreground placeholder:text-muted-foreground",
            "transition-all duration-150"
          )}
          style={{
            fontSize: text.fontSize,
            fontWeight: text.isBold ? 'bold' : 'normal',
            color: text.color,
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        />
      ) : (
        <div
          className={cn(
            "px-2 py-1 rounded-md whitespace-pre-wrap break-words max-w-[300px]",
            "transition-all duration-150",
            isSelected && "ring-2 ring-primary ring-offset-2 bg-primary/5"
          )}
          style={{
            fontSize: text.fontSize,
            fontWeight: text.isBold ? 'bold' : 'normal',
            color: text.color,
            minHeight: text.fontSize + 8,
          }}
        >
          {text.content || (
            <span className="text-muted-foreground italic">
              Click to edit
            </span>
          )}
        </div>
      )}

      {/* Control Buttons - Show when selected and not editing */}
      {isSelected && !isEditing && (
        <div className="absolute -top-3 -right-3 flex gap-1 animate-fade-in z-50">
          {/* Style Settings Button */}
          <button
            onClick={toggleStylePanel}
            className={cn(
              "p-1.5 rounded-full shadow-md hover:scale-110 transition-all duration-150",
              showStylePanel 
                ? "bg-primary text-primary-foreground" 
                : "bg-card border text-muted-foreground hover:text-foreground"
            )}
            title="Text styles"
          >
            <Settings size={12} />
          </button>
          
          {/* Delete Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1.5 rounded-full bg-destructive text-destructive-foreground shadow-md hover:scale-110 transition-all duration-150"
            title="Delete text"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Style Panel - Show when style button is clicked */}
      {showStylePanel && isSelected && !isEditing && (
        <div 
          className="absolute top-full left-0 mt-3 p-4 bg-card border rounded-xl shadow-2xl z-50 animate-fade-in min-w-[200px]"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Font Size Section */}
          <div className="mb-4">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Font Size
            </label>
            <div className="flex flex-wrap gap-1">
              {fontSizes.map((size) => (
                <button
                  key={size}
                  onClick={() => onStyleChange({ fontSize: size })}
                  className={cn(
                    "px-2.5 py-1.5 text-xs rounded-md font-medium transition-all duration-150",
                    text.fontSize === size 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted hover:bg-muted/80 text-foreground"
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Bold Toggle Section */}
          <div className="mb-4">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Style
            </label>
            <button
              onClick={() => onStyleChange({ isBold: !text.isBold })}
              className={cn(
                "px-4 py-2 text-sm rounded-md flex items-center gap-2 font-medium transition-all duration-150",
                text.isBold 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted hover:bg-muted/80 text-foreground"
              )}
            >
              <Bold size={14} />
              Bold
            </button>
          </div>

          {/* Color Picker Section */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Color
            </label>
            <div className="flex gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => onStyleChange({ color })}
                  className={cn(
                    "w-7 h-7 rounded-full border-2 transition-all duration-150 hover:scale-110",
                    text.color === color 
                      ? "border-foreground ring-2 ring-primary/50" 
                      : "border-transparent"
                  )}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
