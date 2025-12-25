import { useState } from 'react';
import { X } from 'lucide-react';

type ConnectionType = 'HTTP' | 'WS' | 'Queue' | 'TCP' | 'gRPC';

interface Position {
  x: number;
  y: number;
}

interface DiagramNode {
  id: string;
  type: string;
  title: string;
  position: Position;
  notes: string;
}

interface Connection {
  id: string;
  from: string;
  to: string;
  label: string;
}

interface ConnectionLineProps {
  connection: Connection;
  fromNode: DiagramNode;
  toNode: DiagramNode;
  onLabelChange: (label: string) => void;
  onDelete: () => void;
}

const getNodeCenter = (node: DiagramNode) => ({
  x: node.position.x + 70,
  y: node.position.y + 40,
});

const connectionColors: Record<string, string> = {
  HTTP: '#3b82f6',
  WS: '#10b981',
  Queue: '#f59e0b',
  TCP: '#6b7280',
  gRPC: '#8b5cf6',
};

const connectionTypes: ConnectionType[] = ['HTTP', 'WS', 'Queue', 'TCP', 'gRPC'];

export const ConnectionLine = ({
  connection,
  fromNode,
  toNode,
  onLabelChange,
  onDelete,
}: ConnectionLineProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showLabelPicker, setShowLabelPicker] = useState(false);

  const from = getNodeCenter(fromNode);
  const to = getNodeCenter(toNode);

  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;

  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const arrowLength = 10;
  const arrowAngle = Math.PI / 6;

  const arrowX = to.x - 30 * Math.cos(angle);
  const arrowY = to.y - 30 * Math.sin(angle);
  
  const arrow1X = arrowX - arrowLength * Math.cos(angle - arrowAngle);
  const arrow1Y = arrowY - arrowLength * Math.sin(angle - arrowAngle);
  const arrow2X = arrowX - arrowLength * Math.cos(angle + arrowAngle);
  const arrow2Y = arrowY - arrowLength * Math.sin(angle + arrowAngle);

  const lineColor = connectionColors[connection.label] || connectionColors.HTTP;

  return (
    <g
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        if (!showLabelPicker) setShowLabelPicker(false);
      }}
    >
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={lineColor}
        strokeWidth={isHovered ? 3 : 2}
        strokeDasharray={connection.label === 'Queue' ? '8,4' : undefined}
        className="transition-all duration-200"
      />

      <polygon
        points={`${arrowX},${arrowY} ${arrow1X},${arrow1Y} ${arrow2X},${arrow2Y}`}
        fill={lineColor}
      />

      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke="transparent"
        strokeWidth={20}
        className="cursor-pointer"
        onClick={() => setShowLabelPicker(!showLabelPicker)}
      />

      <foreignObject
        x={midX - 40}
        y={midY - 12}
        width={80}
        height={24}
        className="pointer-events-none"
      >
        <div
          className="flex items-center justify-center h-full pointer-events-auto"
          onClick={() => setShowLabelPicker(!showLabelPicker)}
        >
          <span
            className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-card border shadow-sm cursor-pointer hover:bg-muted transition-colors"
            style={{ color: lineColor }}
          >
            {connection.label}
          </span>
        </div>
      </foreignObject>

      {isHovered && (
        <foreignObject x={midX + 30} y={midY - 10} width={20} height={20}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="w-5 h-5 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-md hover:scale-110 transition-transform"
          >
            <X size={10} />
          </button>
        </foreignObject>
      )}

      {showLabelPicker && (
        <foreignObject x={midX - 50} y={midY + 15} width={100} height={140}>
          <div className="bg-card border rounded-md shadow-lg p-1 animate-fade-in">
            {connectionTypes.map((type) => (
              <button
                key={type}
                onClick={() => {
                  onLabelChange(type);
                  setShowLabelPicker(false);
                }}
                className="w-full px-2 py-1 text-xs font-mono text-left hover:bg-muted rounded transition-colors"
                style={{ color: connectionColors[type] }}
              >
                {type}
              </button>
            ))}
          </div>
        </foreignObject>
      )}
    </g>
  );
};
