import { useState, useEffect, useCallback } from 'react';
import type { Shape, ShapeType } from '@/components/diagram/ShapeComponent';
import type { TextElement } from '@/components/diagram/TextComponent';

// Types defined inline to avoid any circular dependency issues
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

interface Connection {
  id: string;
  from: string;
  to: string;
  label: string;
}

interface DiagramState {
  nodes: DiagramNode[];
  connections: Connection[];
  shapes: Shape[];
  texts: TextElement[];
}

const STORAGE_KEY = 'system-design-diagram';

const generateId = (): string => Math.random().toString(36).substring(2, 9);

const initialState: DiagramState = {
  nodes: [],
  connections: [],
  shapes: [],
  texts: [],
};

const loadState = (): DiagramState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure shapes and texts arrays exist for backward compatibility
      return {
        ...initialState,
        ...parsed,
        shapes: parsed.shapes || [],
        texts: parsed.texts || [],
      };
    }
  } catch (e) {
    console.error('Failed to load diagram state:', e);
  }
  return initialState;
};

const saveState = (state: DiagramState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save diagram state:', e);
  }
};

export const useDiagramStore = () => {
  const [state, setState] = useState<DiagramState>(loadState);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // Manual save function
  const manualSave = useCallback(() => {
    saveState(state);
  }, [state]);

  // Clear all selections
  const clearAllSelections = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedShapeId(null);
    setSelectedTextId(null);
  }, []);

  // Node operations
  const addNode = useCallback((type: NodeType, position?: Position) => {
    const defaultTitles: Record<NodeType, string> = {
      client: 'Client',
      server: 'Server',
      database: 'Database',
      cache: 'Cache',
      api: 'API Gateway',
    };

    const newNode: DiagramNode = {
      id: generateId(),
      type,
      title: defaultTitles[type],
      position: position || { x: 100 + Math.random() * 200, y: 100 + Math.random() * 200 },
      notes: '',
    };

    setState(prev => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));

    return newNode.id;
  }, []);

  const updateNodePosition = useCallback((id: string, position: Position) => {
    setState(prev => ({
      ...prev,
      nodes: prev.nodes.map(node =>
        node.id === id ? { ...node, position } : node
      ),
    }));
  }, []);

  const updateNodeTitle = useCallback((id: string, title: string) => {
    setState(prev => ({
      ...prev,
      nodes: prev.nodes.map(node =>
        node.id === id ? { ...node, title } : node
      ),
    }));
  }, []);

  const updateNodeNotes = useCallback((id: string, notes: string) => {
    setState(prev => ({
      ...prev,
      nodes: prev.nodes.map(node =>
        node.id === id ? { ...node, notes } : node
      ),
    }));
  }, []);

  const deleteNode = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      nodes: prev.nodes.filter(node => node.id !== id),
      connections: prev.connections.filter(
        conn => conn.from !== id && conn.to !== id
      ),
    }));
    if (selectedNodeId === id) {
      setSelectedNodeId(null);
    }
  }, [selectedNodeId]);

  // Connection operations
  const addConnection = useCallback((from: string, to: string, label: string = 'HTTP') => {
    setState(prev => {
      const exists = prev.connections.some(
        conn => (conn.from === from && conn.to === to) || (conn.from === to && conn.to === from)
      );
      if (exists || from === to) return prev;

      const newConnection: Connection = {
        id: generateId(),
        from,
        to,
        label,
      };

      return {
        ...prev,
        connections: [...prev.connections, newConnection],
      };
    });
  }, []);

  const updateConnectionLabel = useCallback((id: string, label: string) => {
    setState(prev => ({
      ...prev,
      connections: prev.connections.map(conn =>
        conn.id === id ? { ...conn, label } : conn
      ),
    }));
  }, []);

  const deleteConnection = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      connections: prev.connections.filter(conn => conn.id !== id),
    }));
  }, []);

  // Shape operations
  const addShape = useCallback((type: ShapeType, position?: Position) => {
    const newShape: Shape = {
      id: generateId(),
      type,
      x: position?.x || 150 + Math.random() * 100,
      y: position?.y || 150 + Math.random() * 100,
      width: type === 'line' ? 150 : 100,
      height: type === 'line' ? 4 : 80,
      color: '#3b82f6',
      strokeWidth: 2,
    };

    setState(prev => ({
      ...prev,
      shapes: [...prev.shapes, newShape],
    }));

    setSelectedShapeId(newShape.id);
    setSelectedNodeId(null);
    setSelectedTextId(null);

    return newShape.id;
  }, []);

  const updateShapePosition = useCallback((id: string, x: number, y: number) => {
    setState(prev => ({
      ...prev,
      shapes: prev.shapes.map(shape =>
        shape.id === id ? { ...shape, x, y } : shape
      ),
    }));
  }, []);

  const updateShapeSize = useCallback((id: string, width: number, height: number) => {
    setState(prev => ({
      ...prev,
      shapes: prev.shapes.map(shape =>
        shape.id === id ? { ...shape, width, height } : shape
      ),
    }));
  }, []);

  const deleteShape = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      shapes: prev.shapes.filter(shape => shape.id !== id),
    }));
    if (selectedShapeId === id) {
      setSelectedShapeId(null);
    }
  }, [selectedShapeId]);

  // Text operations
  const addText = useCallback((position?: Position) => {
    const newText: TextElement = {
      id: generateId(),
      x: position?.x || 200 + Math.random() * 100,
      y: position?.y || 200 + Math.random() * 100,
      content: '', // Start with empty content so user can type immediately
      fontSize: 16,
      isBold: false,
      color: '#374151',
      isNew: true, // Flag to trigger auto-edit mode
    };

    setState(prev => ({
      ...prev,
      texts: [...prev.texts, newText],
    }));

    setSelectedTextId(newText.id);
    setSelectedNodeId(null);
    setSelectedShapeId(null);

    return newText.id;
  }, []);

  const updateTextPosition = useCallback((id: string, x: number, y: number) => {
    setState(prev => ({
      ...prev,
      texts: prev.texts.map(text =>
        text.id === id ? { ...text, x, y } : text
      ),
    }));
  }, []);

  const updateTextContent = useCallback((id: string, content: string) => {
    setState(prev => ({
      ...prev,
      texts: prev.texts.map(text =>
        text.id === id ? { ...text, content } : text
      ),
    }));
  }, []);

  const updateTextStyle = useCallback((id: string, updates: Partial<TextElement>) => {
    setState(prev => ({
      ...prev,
      texts: prev.texts.map(text =>
        text.id === id ? { ...text, ...updates } : text
      ),
    }));
  }, []);

  const deleteText = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      texts: prev.texts.filter(text => text.id !== id),
    }));
    if (selectedTextId === id) {
      setSelectedTextId(null);
    }
  }, [selectedTextId]);

  // Clear all
  const clearDiagram = useCallback(() => {
    setState(initialState);
    setSelectedNodeId(null);
    setSelectedShapeId(null);
    setSelectedTextId(null);
    setConnectingFrom(null);
  }, []);

  const selectedNode = state.nodes.find(n => n.id === selectedNodeId) || null;
  const selectedShape = state.shapes.find(s => s.id === selectedShapeId) || null;
  const selectedText = state.texts.find(t => t.id === selectedTextId) || null;

  return {
    // State
    nodes: state.nodes,
    connections: state.connections,
    shapes: state.shapes,
    texts: state.texts,
    
    // Selection state
    selectedNodeId,
    selectedNode,
    selectedShapeId,
    selectedShape,
    selectedTextId,
    selectedText,
    connectingFrom,
    
    // Selection setters
    setSelectedNodeId,
    setSelectedShapeId,
    setSelectedTextId,
    setConnectingFrom,
    clearAllSelections,
    
    // Node operations
    addNode,
    updateNodePosition,
    updateNodeTitle,
    updateNodeNotes,
    deleteNode,
    
    // Connection operations
    addConnection,
    updateConnectionLabel,
    deleteConnection,
    
    // Shape operations
    addShape,
    updateShapePosition,
    updateShapeSize,
    deleteShape,
    
    // Text operations
    addText,
    updateTextPosition,
    updateTextContent,
    updateTextStyle,
    deleteText,
    
    // Other operations
    clearDiagram,
    manualSave,
  };
};

export type { NodeType, Position, DiagramNode, Connection, DiagramState };
