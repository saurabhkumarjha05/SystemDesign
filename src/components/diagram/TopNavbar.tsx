import { useState } from 'react';
import { 
  Save, 
  Download, 
  Trash2, 
  Wrench, 
  MousePointer, 
  Type, 
  Square, 
  Circle, 
  Minus,
  ArrowRight,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToolType = 'select' | 'arrow' | 'line' | 'rectangle' | 'circle' | 'text';

interface TopNavbarProps {
  onSave: () => void;
  onExport: () => void;
  onClear: () => void;
  currentTool: ToolType;
  onToolChange: (tool: ToolType) => void;
}

const tools: { type: ToolType; label: string; icon: React.ReactNode }[] = [
  { type: 'select', label: 'Select', icon: <MousePointer size={16} /> },
  { type: 'arrow', label: 'Arrow', icon: <ArrowRight size={16} /> },
  { type: 'line', label: 'Line', icon: <Minus size={16} /> },
  { type: 'rectangle', label: 'Rectangle', icon: <Square size={16} /> },
  { type: 'circle', label: 'Circle', icon: <Circle size={16} /> },
  { type: 'text', label: 'Text', icon: <Type size={16} /> },
];

export const TopNavbar = ({ 
  onSave, 
  onExport, 
  onClear, 
  currentTool, 
  onToolChange 
}: TopNavbarProps) => {
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const currentToolData = tools.find(t => t.type === currentTool);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-14 z-50 bg-card/80 backdrop-blur-xl border-b border-border shadow-sm">
        <div className="h-full px-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <svg 
                width="18" 
                height="18" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
                className="text-primary-foreground"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <path d="M14 17h7M17.5 14v7" />
              </svg>
            </div>
            <span className="font-semibold text-foreground hidden sm:block">
              System Design Visualizer
            </span>
          </div>

          {/* Center - Tools */}
          <div className="flex items-center gap-2">
            {/* Tools Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowToolsMenu(!showToolsMenu)}
                className={cn(
                  "nav-btn flex items-center gap-2",
                  showToolsMenu && "bg-muted"
                )}
              >
                <Wrench size={16} />
                <span className="hidden sm:inline">Tools</span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted text-xs">
                  {currentToolData?.icon}
                  <span className="hidden md:inline">{currentToolData?.label}</span>
                </span>
                <ChevronDown size={14} className={cn(
                  "transition-transform duration-200",
                  showToolsMenu && "rotate-180"
                )} />
              </button>

              {showToolsMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowToolsMenu(false)} 
                  />
                  <div className="absolute top-full left-0 mt-2 w-48 bg-card border rounded-lg shadow-xl z-50 overflow-hidden animate-fade-in">
                    <div className="p-1">
                      {tools.map((tool) => (
                        <button
                          key={tool.type}
                          onClick={() => {
                            onToolChange(tool.type);
                            setShowToolsMenu(false);
                          }}
                          className={cn(
                            "w-full px-3 py-2 flex items-center gap-3 rounded-md text-sm transition-all duration-150",
                            "hover:bg-muted",
                            currentTool === tool.type && "bg-primary/10 text-primary"
                          )}
                        >
                          <span className={cn(
                            "p-1.5 rounded",
                            currentTool === tool.type ? "bg-primary text-primary-foreground" : "bg-muted"
                          )}>
                            {tool.icon}
                          </span>
                          <span className="font-medium">{tool.label}</span>
                          {currentTool === tool.type && (
                            <span className="ml-auto text-xs text-primary">Active</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right - Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={onSave} className="nav-btn">
              <Save size={16} />
              <span className="hidden sm:inline">Save</span>
            </button>

            <button onClick={onExport} className="nav-btn nav-btn-primary">
              <Download size={16} />
              <span className="hidden sm:inline">Export PNG</span>
            </button>

            <button 
              onClick={() => setShowClearConfirm(true)} 
              className="nav-btn nav-btn-danger"
            >
              <Trash2 size={16} />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border rounded-xl shadow-2xl p-6 max-w-sm mx-4 animate-scale-in">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
              <Trash2 size={24} className="text-destructive" />
            </div>
            <h3 className="text-lg font-semibold text-center mb-2">Clear Canvas?</h3>
            <p className="text-sm text-muted-foreground text-center mb-6">
              This will remove all components, connections, and shapes. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2 rounded-lg border bg-muted hover:bg-muted/80 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onClear();
                  setShowClearConfirm(false);
                }}
                className="flex-1 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 font-medium transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
