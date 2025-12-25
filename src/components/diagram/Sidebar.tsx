import { Monitor, Server, Database, Zap, Globe, Trash2, Download } from 'lucide-react';

type NodeType = 'client' | 'server' | 'database' | 'cache' | 'api';

interface SidebarProps {
  onAddNode: (type: NodeType) => void;
  onClear: () => void;
  onExport: () => void;
}

const nodeTypes: { type: NodeType; label: string; icon: React.ReactNode; description: string }[] = [
  { type: 'client', label: 'Client', icon: <Monitor size={18} />, description: 'Browser, Mobile App' },
  { type: 'server', label: 'Server', icon: <Server size={18} />, description: 'Backend Service' },
  { type: 'database', label: 'Database', icon: <Database size={18} />, description: 'SQL, NoSQL' },
  { type: 'cache', label: 'Cache', icon: <Zap size={18} />, description: 'Redis, Memcached' },
  { type: 'api', label: 'API', icon: <Globe size={18} />, description: 'Gateway, Load Balancer' },
];

export const Sidebar = ({ onAddNode, onClear, onExport }: SidebarProps) => {
  return (
    <aside className="w-64 h-full bg-sidebar-bg border-r border-sidebar-border flex flex-col">
      <div className="p-4 border-b border-sidebar-border">
        <h1 className="text-lg font-semibold text-sidebar-foreground tracking-tight">
          System Design
        </h1>
        <p className="text-xs text-sidebar-foreground/60 mt-0.5">
          Drag components to canvas
        </p>
      </div>

      <div className="flex-1 p-3 space-y-2">
        <p className="text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider px-1 mb-3">
          Components
        </p>
        {nodeTypes.map(({ type, label, icon, description }) => (
          <button
            key={type}
            onClick={() => onAddNode(type)}
            className="sidebar-btn group"
          >
            <span className="p-1.5 rounded bg-primary/20 text-sidebar-foreground">
              {icon}
            </span>
            <div className="flex-1 min-w-0">
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-xs text-sidebar-foreground/50 truncate">
                {description}
              </span>
            </div>
          </button>
        ))}
      </div>

      <div className="p-3 border-t border-sidebar-border">
        <p className="text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider px-1 mb-2">
          Instructions
        </p>
        <ul className="text-xs text-sidebar-foreground/60 space-y-1 px-1">
          <li>• Click component to add</li>
          <li>• Drag to reposition</li>
          <li>• Double-click to edit title</li>
          <li>• Select 2 nodes to connect</li>
          <li>• Click connection to edit</li>
        </ul>
      </div>

      <div className="p-3 border-t border-sidebar-border space-y-2">
        <button
          onClick={onExport}
          className="sidebar-btn bg-primary/20 hover:bg-primary/30"
        >
          <Download size={18} />
          <span>Export PNG</span>
        </button>
        <button
          onClick={onClear}
          className="sidebar-btn bg-destructive/10 hover:bg-destructive/20 text-red-400"
        >
          <Trash2 size={18} />
          <span>Clear Canvas</span>
        </button>
      </div>
    </aside>
  );
};
