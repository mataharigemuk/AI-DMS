import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, ChevronRight, ChevronDown, Files, Building2, FolderOpen, FileType, Tag } from 'lucide-react';
import clsx from 'clsx';
import useStore from '../store/useStore';
import { StatusBadge } from '../components/ui/Badge';

const LEVEL_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#3b82f6', '#10b981'];

function TreeNode({ node, depth = 0, navigate }) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.children?.length > 0;
  const indent = depth * 20;

  return (
    <div>
      <div
        className={clsx(
          'flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 group',
          node.type === 'document'
            ? 'hover:bg-indigo-50 dark:hover:bg-indigo-950/20'
            : 'hover:bg-gray-100 dark:hover:bg-gray-800'
        )}
        style={{ paddingLeft: `${indent + 12}px` }}
        onClick={() => {
          if (node.type === 'document') navigate(`/documents/${node.id}`);
          else if (hasChildren) setOpen(!open);
        }}
      >
        <div className="flex-shrink-0">
          {node.type === 'document' ? (
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: node.color || '#6366f1' }} />
          ) : hasChildren ? (
            <div className={clsx('transition-transform duration-150', open ? 'rotate-90' : '')}>
              <ChevronRight size={14} className="text-gray-400" />
            </div>
          ) : (
            <div className="w-3.5 h-3.5" />
          )}
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          {node.icon && <node.icon size={14} style={{ color: node.color }} className="flex-shrink-0" />}
          <span className={clsx(
            'text-sm truncate',
            node.type === 'document'
              ? 'text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
              : 'font-semibold text-gray-900 dark:text-gray-100'
          )}>
            {node.label}
          </span>
          {node.count !== undefined && (
            <span className="ml-auto text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full flex-shrink-0">
              {node.count}
            </span>
          )}
          {node.type === 'document' && node.status && (
            <div className="ml-auto flex-shrink-0"><StatusBadge status={node.status} /></div>
          )}
        </div>
      </div>

      {open && hasChildren && (
        <div className="animate-fade-in">
          {node.children.map((child, i) => (
            <TreeNode key={child.id || i} node={child} depth={depth + 1} navigate={navigate} />
          ))}
        </div>
      )}
    </div>
  );
}

function MindMapNode({ node, x, y, radius, level = 0 }) {
  const [hovered, setHovered] = useState(false);
  const color = LEVEL_COLORS[level % LEVEL_COLORS.length];
  const r = radius || (level === 0 ? 50 : level === 1 ? 38 : 28);

  return (
    <g
      transform={`translate(${x},${y})`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="cursor-pointer"
    >
      <circle
        r={hovered ? r + 3 : r}
        fill={level === 0 ? color : `${color}20`}
        stroke={color}
        strokeWidth={level === 0 ? 0 : 2}
        opacity={hovered ? 1 : 0.9}
        style={{ transition: 'all 0.2s' }}
      />
      <text
        textAnchor="middle"
        dominantBaseline="middle"
        fill={level === 0 ? 'white' : color}
        fontSize={level === 0 ? 11 : level === 1 ? 10 : 9}
        fontWeight="600"
        fontFamily="Inter, sans-serif"
      >
        {node.label?.length > 10 ? node.label.slice(0, 9) + '…' : node.label}
      </text>
      {node.count !== undefined && level > 0 && (
        <text
          textAnchor="middle"
          dominantBaseline="middle"
          y={r - 8}
          fill={color}
          fontSize={8}
          fontWeight="600"
        >
          {node.count}
        </text>
      )}
    </g>
  );
}

export default function KnowledgeExplorerPage() {
  const navigate = useNavigate();
  const { documents, departments, projects, docTypes, tags } = useStore();
  const [view, setView] = useState('tree');
  const [groupBy, setGroupBy] = useState('department');

  const treeData = useMemo(() => {
    const byDept = {};
    documents.forEach(doc => {
      const dept = doc.department || 'Uncategorized';
      if (!byDept[dept]) byDept[dept] = {};
      const proj = doc.project || 'General';
      if (!byDept[dept][proj]) byDept[dept][proj] = [];
      byDept[dept][proj].push(doc);
    });

    const byProject = {};
    documents.forEach(doc => {
      const proj = doc.project || 'General';
      if (!byProject[proj]) byProject[proj] = {};
      const dept = doc.department || 'Uncategorized';
      if (!byProject[proj][dept]) byProject[proj][dept] = [];
      byProject[proj][dept].push(doc);
    });

    const byType = {};
    documents.forEach(doc => {
      const type = doc.docType || 'Other';
      if (!byType[type]) byType[type] = [];
      byType[type].push(doc);
    });

    if (groupBy === 'department') {
      return {
        id: 'root', label: 'All Documents', icon: Files, count: documents.length,
        children: Object.entries(byDept).map(([deptName, projs]) => {
          const dept = departments.find(d => d.name === deptName);
          return {
            id: `dept-${deptName}`, label: deptName, icon: Building2, color: dept?.color || '#6366f1',
            count: Object.values(projs).flat().length,
            children: Object.entries(projs).map(([projName, docs]) => {
              const proj = projects.find(p => p.name === projName);
              return {
                id: `proj-${deptName}-${projName}`, label: projName, icon: FolderOpen, color: proj?.color || '#8b5cf6',
                count: docs.length,
                children: docs.map(doc => ({
                  id: doc.id, label: doc.title, type: 'document', status: doc.status,
                  color: dept?.color || '#6366f1',
                })),
              };
            }),
          };
        }),
      };
    }

    if (groupBy === 'project') {
      return {
        id: 'root', label: 'All Documents', icon: Files, count: documents.length,
        children: Object.entries(byProject).map(([projName, depts]) => {
          const proj = projects.find(p => p.name === projName);
          return {
            id: `proj-${projName}`, label: projName, icon: FolderOpen, color: proj?.color || '#6366f1',
            count: Object.values(depts).flat().length,
            children: Object.entries(depts).map(([deptName, docs]) => {
              const dept = departments.find(d => d.name === deptName);
              return {
                id: `dept-${projName}-${deptName}`, label: deptName, icon: Building2, color: dept?.color || '#8b5cf6',
                count: docs.length,
                children: docs.map(doc => ({
                  id: doc.id, label: doc.title, type: 'document', status: doc.status,
                  color: proj?.color || '#6366f1',
                })),
              };
            }),
          };
        }),
      };
    }

    return {
      id: 'root', label: 'All Documents', icon: Files, count: documents.length,
      children: Object.entries(byType).map(([typeName, docs]) => {
        const dt = docTypes.find(t => t.name === typeName);
        return {
          id: `type-${typeName}`, label: typeName, icon: FileType, color: dt?.color || '#6366f1',
          count: docs.length,
          children: docs.map(doc => ({
            id: doc.id, label: doc.title, type: 'document', status: doc.status, color: dt?.color,
          })),
        };
      }),
    };
  }, [documents, departments, projects, docTypes, groupBy]);

  // Mind map positions (simplified)
  const mindMapData = useMemo(() => {
    const cx = 450, cy = 350;
    const nodes = [{ id: 'root', label: 'Documents', x: cx, y: cy, level: 0 }];
    const edges = [];
    const children = treeData.children || [];
    const angleStep = (2 * Math.PI) / Math.max(children.length, 1);

    children.forEach((child, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const r1 = 160;
      const x = cx + r1 * Math.cos(angle);
      const y = cy + r1 * Math.sin(angle);
      nodes.push({ id: child.id, label: child.label, x, y, level: 1, color: child.color, count: child.count });
      edges.push({ from: { x: cx, y: cy }, to: { x, y } });

      const subChildren = child.children || [];
      const subAngleStep = Math.PI / Math.max(subChildren.length, 1);
      const baseAngle = angle - Math.PI / 2;

      subChildren.slice(0, 5).forEach((sub, j) => {
        const subAngle = angle + (j - (subChildren.length - 1) / 2) * (subAngleStep * 0.6);
        const r2 = 280;
        const sx = cx + r2 * Math.cos(subAngle);
        const sy = cy + r2 * Math.sin(subAngle);
        nodes.push({ id: sub.id, label: sub.label, x: sx, y: sy, level: 2, color: child.color, count: sub.count });
        edges.push({ from: { x, y }, to: { x: sx, y: sy } });
      });
    });

    return { nodes, edges };
  }, [treeData]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Knowledge Explorer</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Hierarchical navigation of your document intelligence</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={groupBy}
            onChange={e => setGroupBy(e.target.value)}
            className="select-field py-2 text-sm w-40"
          >
            <option value="department">By Department</option>
            <option value="project">By Project</option>
            <option value="type">By Type</option>
          </select>
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {[
              { key: 'tree', label: 'Tree' },
              { key: 'mindmap', label: 'Mind Map' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setView(key)}
                className={clsx(
                  'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                  view === key ? 'bg-white dark:bg-gray-900 shadow text-gray-900 dark:text-gray-100' : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === 'tree' ? (
        <div className="card p-4">
          <TreeNode node={treeData} navigate={navigate} />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <svg
            viewBox="0 0 900 700"
            className="w-full"
            style={{ minHeight: '500px', maxHeight: '600px' }}
          >
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#f0f0f0" strokeWidth="0.5" className="dark:stroke-gray-800" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Edges */}
            {mindMapData.edges.map((edge, i) => (
              <line
                key={i}
                x1={edge.from.x} y1={edge.from.y}
                x2={edge.to.x} y2={edge.to.y}
                stroke="#6366f1" strokeWidth="1.5" strokeOpacity="0.3"
                strokeDasharray={edge.to ? '0' : '4,4'}
              />
            ))}

            {/* Nodes */}
            {mindMapData.nodes.map((node) => (
              <MindMapNode
                key={node.id}
                node={node}
                x={node.x}
                y={node.y}
                level={node.level}
                color={node.color}
              />
            ))}
          </svg>
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-400 dark:text-gray-500 text-center">
            Mind map shows top-level hierarchy. Switch to Tree view for detailed navigation.
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Departments', count: departments.length, icon: Building2, color: '#6366f1' },
          { label: 'Projects', count: projects.length, icon: FolderOpen, color: '#8b5cf6' },
          { label: 'Document Types', count: docTypes.length, icon: FileType, color: '#ec4899' },
          { label: 'Total Docs', count: documents.length, icon: Files, color: '#3b82f6' },
        ].map(({ label, count, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
              <Icon size={16} style={{ color }} />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{count}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
