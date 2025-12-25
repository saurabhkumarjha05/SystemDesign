import { FileText, X } from 'lucide-react';

interface DiagramNode {
  id: string;
  type: string;
  title: string;
  position: { x: number; y: number };
  notes: string;
}

interface NotesPanelProps {
  node: DiagramNode | null;
  onNotesChange: (notes: string) => void;
  onClose: () => void;
}

export const NotesPanel = ({ node, onNotesChange, onClose }: NotesPanelProps) => {
  if (!node) return null;

  return (
    <div className="absolute right-4 top-4 w-72 bg-card border rounded-lg shadow-xl notes-panel-enter overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/50">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-muted-foreground" />
          <span className="font-medium text-sm">Notes</span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-md hover:bg-muted transition-colors duration-150"
        >
          <X size={16} className="text-muted-foreground" />
        </button>
      </div>

      {/* Node Info */}
      <div className="p-3 border-b bg-muted/30">
        <p className="text-sm font-semibold text-foreground">{node.title}</p>
        <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">{node.type}</p>
      </div>

      {/* Notes Textarea */}
      <div className="p-3">
        <textarea
          value={node.notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Add notes about this component..."
          className="w-full h-32 p-3 text-sm bg-background border rounded-md resize-none transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
        />
        <p className="text-xs text-muted-foreground mt-2">
          Notes are auto-saved to local storage.
        </p>
      </div>
    </div>
  );
};
