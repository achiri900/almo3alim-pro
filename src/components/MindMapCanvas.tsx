import React, { useState } from 'react';
import { Network, Plus, Trash2, Edit2, ZoomIn, ZoomOut, Maximize2, Sparkles, Download } from 'lucide-react';
import { MindMapNode } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface MindMapCanvasProps {
  initialData: MindMapNode;
  onSave?: (data: MindMapNode) => void;
}

// Simple algorithm to recursively compute tree layouts for rendering
interface PositionedNode {
  id: string;
  label: string;
  description?: string;
  x: number;
  y: number;
  parentId?: string;
  depth: number;
  children?: PositionedNode[];
  isExpanded: boolean;
}

export default function MindMapCanvas({ initialData, onSave }: MindMapCanvasProps) {
  const [treeData, setTreeData] = useState<MindMapNode>(initialData);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // Helper to reliably generate distinct storage keys for each mind-map instance based on ID and label
  const getStorageKeys = (data: MindMapNode) => {
    const mindMapId = data?.id || 'default';
    const mindMapLabel = data?.label || '';
    const storageKeySuffix = `${mindMapId}_${encodeURIComponent(mindMapLabel)}`;
    return {
      zoomKey: `mindmap_zoom_${storageKeySuffix}`,
      panKey: `mindmap_pan_${storageKeySuffix}`
    };
  };

  // Initial states with custom lazy state loaders for seamless view persistence on reload
  const [zoom, setZoomState] = useState<number>(() => {
    const keys = getStorageKeys(initialData);
    const savedZoom = localStorage.getItem(keys.zoomKey);
    return savedZoom ? Number(savedZoom) : 1;
  });

  const [pan, setPanState] = useState(() => {
    const keys = getStorageKeys(initialData);
    const savedPan = localStorage.getItem(keys.panKey);
    try {
      return savedPan ? JSON.parse(savedPan) : { x: 300, y: 150 };
    } catch (e) {
      return { x: 300, y: 150 };
    }
  });

  // State write wrappers that automatically sync user interactions to localStorage
  const setZoom = (value: number | ((prev: number) => number)) => {
    setZoomState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      const keys = getStorageKeys(initialData);
      localStorage.setItem(keys.zoomKey, next.toString());
      return next;
    });
  };

  const setPan = (value: { x: number; y: number } | ((prev: { x: number; y: number }) => { x: number; y: number })) => {
    setPanState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      const keys = getStorageKeys(initialData);
      localStorage.setItem(keys.panKey, JSON.stringify(next));
      return next;
    });
  };

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // High-fidelity zoom and pan interactive references
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const touchStartDistRef = React.useRef<number | null>(null);
  const touchStartZoomRef = React.useRef<number>(1);
  const zoomRef = React.useRef(zoom);
  const panRef = React.useRef(pan);

  React.useEffect(() => {
    zoomRef.current = zoom;
    panRef.current = pan;
  }, [zoom, pan]);

  // Synchronize canvas zoom, pan state, and tree data automatically when initialData changes / is reloaded
  React.useEffect(() => {
    const keys = getStorageKeys(initialData);
    const savedZoom = localStorage.getItem(keys.zoomKey);
    const savedPan = localStorage.getItem(keys.panKey);

    const loadedZoom = savedZoom ? Number(savedZoom) : 1;
    let loadedPan = { x: 300, y: 150 };
    if (savedPan) {
      try {
        loadedPan = JSON.parse(savedPan);
      } catch (e) {
        // use default
      }
    }

    setZoomState(loadedZoom);
    setPanState(loadedPan);
    setTreeData(initialData);
  }, [initialData]);

  // Bind non-passive mousewheel event for smart, smooth pinpoint zooming at mouse coordinates
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = 1.06;
      const oldZoom = zoomRef.current;
      const oldPan = panRef.current;
      
      let nextZoom = oldZoom;
      if (e.deltaY < 0) {
        // zoom in
        nextZoom = Math.min(oldZoom * zoomFactor, 2.0);
      } else {
        // zoom out
        nextZoom = Math.max(oldZoom / zoomFactor, 0.4);
      }

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const newPan = {
        x: mouseX - (mouseX - oldPan.x) * (nextZoom / oldZoom),
        y: mouseY - (mouseY - oldPan.y) * (nextZoom / oldZoom)
      };

      setZoom(nextZoom);
      setPan(newPan);
    };

    canvas.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      canvas.removeEventListener('wheel', handleWheelNative);
    };
  }, []);

  // Multi-touch gestures for interactive mobile pinch zoom and drag panning
  const handleTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).tagName === 'BUTTON' || (e.target as HTMLElement).closest('.card-btn')) return;
    if (e.touches.length === 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
    } else if (e.touches.length === 2) {
      // Pinch to zoom gesture starts
      setIsDragging(false);
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      touchStartDistRef.current = dist;
      touchStartZoomRef.current = zoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      const touch = e.touches[0];
      setPan({
        x: touch.clientX - dragStart.x,
        y: touch.clientY - dragStart.y,
      });
    } else if (e.touches.length === 2) {
      // Pinch to zoom calculations relative to the custom viewport coordinates
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const startDist = touchStartDistRef.current || 1;
      const startZoom = touchStartZoomRef.current || 1;
      
      const factor = dist / startDist;
      const nextZoom = Math.max(0.4, Math.min(startZoom * factor, 2.0));
      
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;
      
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const mouseX = midX - rect.left;
        const mouseY = midY - rect.top;
        
        const oldZoom = zoom;
        setZoom(nextZoom);
        setPan(prev => ({
          x: mouseX - (mouseX - prev.x) * (nextZoom / oldZoom),
          y: mouseY - (mouseY - prev.y) * (nextZoom / oldZoom),
        }));
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchStartDistRef.current = null;
  };
  
  // Node editor state
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editDesc, setEditDesc] = useState('');

  // Track collapsed state of nodes by ID
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newCollapsed = new Set(collapsedIds);
    if (newCollapsed.has(id)) {
      newCollapsed.delete(id);
    } else {
      newCollapsed.add(id);
    }
    setCollapsedIds(newCollapsed);
  };

  // Traverses the tree to layout nodes horizontally
  // Level height spacing = 180, item horizontal spacing = 65
  const layoutTree = (
    node: MindMapNode,
    depth = 0,
    index = { count: 0 },
    parentId?: string
  ): PositionedNode => {
    const isCollapsed = collapsedIds.has(node.id);
    
    // Calculate Y layout
    const yVal = index.count * 80;
    const xVal = depth * 220;
    
    // We increment index for leaf nodes or if collapsed, otherwise keep running
    if (!node.children || node.children.length === 0 || isCollapsed) {
      index.count += 1;
    }

    const children: PositionedNode[] = [];
    if (node.children && !isCollapsed) {
      node.children.forEach((child) => {
        children.push(layoutTree(child, depth + 1, index, node.id));
      });
      
      // Center parent between first and last child if expanded
      if (children.length > 0) {
        // Parent Y will be the average of its immediate children's Y values
        // unless they are collapsed
      }
    }

    // Return positioned element
    return {
      id: node.id,
      label: node.label,
      description: node.description,
      x: xVal,
      y: yVal,
      parentId,
      depth,
      children,
      isExpanded: !isCollapsed,
    };
  };

  // Layout the raw tree data and flatten connections for easy SVG line drawing
  const positionedRoot = layoutTree(treeData);

  // Center parents on children Y coordinates
  const centerParents = (node: PositionedNode) => {
    if (node.children && node.children.length > 0 && node.isExpanded) {
      node.children.forEach(centerParents);
      const firstY = node.children[0].y;
      const lastY = node.children[node.children.length - 1].y;
      node.y = (firstY + lastY) / 2;
    }
  };
  centerParents(positionedRoot);

  // Flatten nodes and lines for drawing
  const flatNodes: PositionedNode[] = [];
  const flatLinks: Array<{ from: { x: number; y: number }; to: { x: number; y: number }; id: string }> = [];

  const flatten = (node: PositionedNode) => {
    flatNodes.push(node);
    if (node.children && node.isExpanded) {
      node.children.forEach((child) => {
        flatLinks.push({
          id: `${node.id}-${child.id}`,
          from: { x: node.x + 140, y: node.y + 24 }, // right edge of card
          to: { x: child.x, y: child.y + 24 },      // left edge of child card
        });
        flatten(child);
      });
    }
  };
  flatten(positionedRoot);

  // Canvas Drag handers
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName === 'BUTTON' || (e.target as HTMLElement).closest('.card-btn')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Node editing actions
  const findAndModifyNode = (
    root: MindMapNode,
    targetId: string,
    action: (node: MindMapNode) => void
  ): boolean => {
    if (root.id === targetId) {
      action(root);
      return true;
    }
    if (root.children) {
      for (const child of root.children) {
        if (findAndModifyNode(child, targetId, action)) return true;
      }
    }
    return false;
  };

  const handleUpdateNode = () => {
    if (!editingNodeId) return;
    const nextTree = { ...treeData };
    findAndModifyNode(nextTree, editingNodeId, (node) => {
      node.label = editLabel;
      node.description = editDesc;
    });
    setTreeData(nextTree);
    setEditingNodeId(null);
    if (onSave) onSave(nextTree);
  };

  const handleAddChildNode = (parentId: string) => {
    const newId = `node-${Date.now()}`;
    const nextTree = { ...treeData };
    findAndModifyNode(nextTree, parentId, (node) => {
      node.children = node.children || [];
      node.children.push({
        id: newId,
        label: 'مفهوم فرعي جديد',
        description: 'اضغط للتحرير والكتابة بالتفصيل.',
      });
    });
    setTreeData(nextTree);
    setSelectedNodeId(newId);
    if (onSave) onSave(nextTree);
  };

  const handleDeleteNode = (id: string) => {
    if (id === 'root') return; // Cannot delete root
    const nextTree = { ...treeData };
    
    // Recursive delete helper
    const deleteChild = (parent: MindMapNode): boolean => {
      if (!parent.children) return false;
      const index = parent.children.findIndex((c) => c.id === id);
      if (index !== -1) {
        parent.children.splice(index, 1);
        return true;
      }
      for (const child of parent.children) {
        if (deleteChild(child)) return true;
      }
      return false;
    };

    deleteChild(nextTree);
    setTreeData(nextTree);
    setSelectedNodeId(null);
    if (onSave) onSave(nextTree);
  };

  const openEditor = (node: PositionedNode) => {
    setEditingNodeId(node.id);
    setEditLabel(node.label);
    setEditDesc(node.description || '');
  };

  // Reset zoom & fit view
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 100, y: 120 });
  };

  return (
    <div className="flex flex-col h-[520px] border border-gray-100 bg-gray-50/50 rounded-2xl overflow-hidden relative select-none">
      <style>{`
        @keyframes borderGlow {
          0% {
            box-shadow: 0 0 6px rgba(88, 213, 201, 0.4), inset 0 0 3px rgba(88, 213, 201, 0.1);
            border-color: #58d5c9;
          }
          50% {
            box-shadow: 0 0 16px rgba(88, 213, 201, 0.8), inset 0 0 10px rgba(88, 213, 201, 0.25);
            border-color: #3abdb1;
          }
          100% {
            box-shadow: 0 0 6px rgba(88, 213, 201, 0.4), inset 0 0 3px rgba(88, 213, 201, 0.1);
            border-color: #58d5c9;
          }
        }
        @keyframes shimmerSweep {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        .shiny-active-node {
          animation: borderGlow 2s infinite ease-in-out, shimmerSweep 6s infinite linear !important;
          background: linear-gradient(120deg, #ffffff 40%, #f2fdfc 50%, #ffffff 60%) !important;
          background-size: 200% 100% !important;
          border-width: 2px !important;
          transform: scale(1.04) !important;
          z-index: 30 !important;
        }
      `}</style>
      
      {/* Top action header info */}
      <div className="bg-white px-4 py-2.5 border-b border-gray-100 flex items-center justify-between text-xs z-10" dir="rtl">
        <div className="flex items-center gap-2 font-bold text-gray-700">
          <Network className="h-4 w-4 text-[#3abdb1]" />
          <span>خطاطة ذهنية تفاعلية بالذكاء الاصطناعي</span>
        </div>
        <div className="text-gray-400 font-mono hidden md:block">
          اسحب للتنقل • استخدم عجلة الفأرة (أو إصبعين باللمس) للتقريب والتكبير
        </div>
        <div className="flex gap-1.5 items-center">
          {/* High-fidelity zoom badge indicator */}
          <span className="text-[11px] font-mono px-2 py-0.5 bg-gray-50 border border-gray-200 text-gray-500 rounded-md font-bold select-none">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => {
              const oldZoom = zoom;
              const nextZoom = Math.min(zoom + 0.15, 2.0);
              setZoom(nextZoom);
              // Zoom around viewport center
              const rect = canvasRef.current?.getBoundingClientRect();
              if (rect) {
                const midX = rect.width / 2;
                const midY = rect.height / 2;
                setPan(p => ({
                  x: midX - (midX - p.x) * (nextZoom / oldZoom),
                  y: midY - (midY - p.y) * (nextZoom / oldZoom)
                }));
              }
            }}
            className="p-1 text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
            title="تقريب"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              const oldZoom = zoom;
              const nextZoom = Math.max(zoom - 0.15, 0.4);
              setZoom(nextZoom);
              // Zoom around viewport center
              const rect = canvasRef.current?.getBoundingClientRect();
              if (rect) {
                const midX = rect.width / 2;
                const midY = rect.height / 2;
                setPan(p => ({
                  x: midX - (midX - p.x) * (nextZoom / oldZoom),
                  y: midY - (midY - p.y) * (nextZoom / oldZoom)
                }));
              }
            }}
            className="p-1 text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
            title="تبعيد"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-1 px-1.5 text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer font-bold flex items-center gap-0.5"
            title="توسيط"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            توسيط
          </button>
        </div>
      </div>

      {/* Main Drag & Drop / Pan Canvas */}
      <div
        ref={canvasRef}
        className={`flex-1 relative overflow-hidden h-full cursor-grab outline-none ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="absolute origin-top-left"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            willChange: 'transform',
          }}
        >
          {/* SVG Pipelines connecting nodes */}
          <svg className="absolute overflow-visible pointer-events-none" style={{ top: 0, left: 0 }}>
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#cccccc" />
              </marker>
            </defs>
            {flatLinks.map((link) => {
              // Draw curved line (cubic bezier) for elegant layout
              const dx = link.to.x - link.from.x;
              const controlX1 = link.from.x + dx * 0.45;
              const controlX2 = link.to.x - dx * 0.45;
              const pathData = `M ${link.from.x} ${link.from.y} C ${controlX1} ${link.from.y}, ${controlX2} ${link.to.y}, ${link.to.x} ${link.to.y}`;
              return (
                <path
                  key={link.id}
                  d={pathData}
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="2.5"
                  markerEnd="url(#arrow)"
                />
              );
            })}
          </svg>

          {/* HTML Nodes */}
          <AnimatePresence>
            {flatNodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const hasChildren = treeData ? (findAndModifyNode({ ...treeData }, node.id, (n) => {}) ? true : false) : false; // Dummy find
              
              // To check if actual children exist
              let actualChildrenCount = 0;
              findAndModifyNode({ ...treeData }, node.id, (n) => {
                actualChildrenCount = n.children?.length || 0;
              });

              return (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 22,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNodeId(node.id);
                  }}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                  }}
                  className={`absolute w-[164px] min-h-[56px] p-2 bg-white rounded-xl border-2 transition-all duration-300 ${
                    isSelected
                      ? 'shiny-active-node'
                      : 'border-slate-200 shadow-sm hover:border-[#58d5c9]/40 hover:scale-[1.01]'
                  } z-10`}
                >
                  {/* Expand / Collapse toggle pill if node has subbranches */}
                  {actualChildrenCount > 0 && (
                    <button
                      onClick={(e) => toggleCollapse(node.id, e)}
                      className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#58d5c9] text-white rounded-full flex items-center justify-center text-[10px] font-bold border border-white hover:bg-[#3abdb1] shadow-sm cursor-pointer"
                    >
                      {collapsedIds.has(node.id) ? '+' : '-'}
                    </button>
                  )}

                  <div className="flex flex-col justify-between h-full text-right select-none">
                    <div>
                      <h5 className="text-[11px] font-bold text-gray-900 leading-tight truncate">
                        {node.label}
                      </h5>
                      {node.description && (
                        <p className="text-[9px] text-gray-400 line-clamp-2 leading-snug mt-0.5">
                          {node.description}
                        </p>
                      )}
                    </div>

                    {/* Node Quick action toolbar (only visible when selected) */}
                    {isSelected && (
                      <div className="mt-2 pt-1 border-t border-slate-100 flex items-center justify-between gap-1 card-btn">
                        <button
                          onClick={() => openEditor(node)}
                          className="p-1 hover:bg-slate-100 text-[#3abdb1] rounded cursor-pointer"
                          title="تحرير النص"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleAddChildNode(node.id)}
                          className="p-1 hover:bg-slate-100 text-emerald-600 rounded cursor-pointer"
                          title="أضف تفرعاً"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        {node.id !== 'root' && (
                          <button
                            onClick={() => handleDeleteNode(node.id)}
                            className="p-1 hover:bg-slate-100 text-red-500 rounded cursor-pointer"
                            title="حذف المفهوم"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Slide-in Simple Node Text Editor Panel */}
      {editingNodeId && (
        <div className="absolute inset-y-0 right-0 w-64 bg-white border-l border-gray-100 p-4 shadow-xl z-20 text-right flex flex-col justify-between" dir="rtl">
          <div>
            <div className="flex items-center gap-1.5 mb-4 text-gray-800 font-bold text-sm">
              <Edit2 className="h-4 w-4 text-[#3abdb1]" />
              <h6>تحرير مفهوم الخطاطة</h6>
            </div>
            
            <div className="space-y-3.5 text-xs text-gray-600">
              <div>
                <label className="block mb-1 font-semibold text-gray-700">مفهوم العقدة (العنوان)</label>
                <input
                  type="text"
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 outline-none focus:border-[#58d5c9] font-medium"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-gray-700">شرح موجز (اختياري)</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={4}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 outline-none focus:border-[#58d5c9] text-[11px] leading-relaxed resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleUpdateNode}
              className="flex-1 py-1.5 bg-[#58d5c9] hover:bg-[#3abdb1] text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              حفظ وتأكيد
            </button>
            <button
              onClick={() => setEditingNodeId(null)}
              className="px-2.5 py-1.5 border border-gray-200 text-gray-500 hover:bg-gray-50 rounded-lg text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
