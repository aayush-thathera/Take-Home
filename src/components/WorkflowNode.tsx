import React, { useState, useEffect, useRef } from 'react';
import { WorkflowNode as NodeType, NodeType as Type } from '../types/workflow';
import './WorkflowNode.css';

interface WorkflowNodeProps {
  node: NodeType;
  onAddNode: (parentId: string, nodeType: Type, branchIndex?: number) => void;
  onDeleteNode: (nodeId: string) => void;
  onUpdateLabel: (nodeId: string, label: string) => void;
  level: number;
  branchIndex?: number;
  branchLabel?: string;
}

export const WorkflowNode: React.FC<WorkflowNodeProps> = ({
  node,
  onAddNode,
  onDeleteNode,
  onUpdateLabel,
  level,
  branchIndex: _branchIndex,
  branchLabel,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.label);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        buttonRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowAddMenu(false);
      }
    };

    if (showAddMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showAddMenu]);

  const handleLabelSubmit = () => {
    if (editValue.trim()) {
      onUpdateLabel(node.id, editValue.trim());
    } else {
      setEditValue(node.label);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLabelSubmit();
    } else if (e.key === 'Escape') {
      setEditValue(node.label);
      setIsEditing(false);
    }
  };

  const getNodeClass = () => {
    const baseClass = 'workflow-node';
    return `${baseClass} ${baseClass}--${node.type}`;
  };

  const canAddChildren = node.type !== 'end';
  const canDelete = node.type !== 'start';

  return (
    <div className="workflow-node-container">
      {branchLabel && (
        <div className="branch-label">{branchLabel}</div>
      )}
      <div className={getNodeClass()}>
        {isEditing ? (
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleLabelSubmit}
            onKeyDown={handleKeyDown}
            className="workflow-node__input"
            autoFocus
          />
        ) : (
          <div
            className="workflow-node__label"
            onDoubleClick={() => setIsEditing(true)}
            title="Double-click to edit"
          >
            {node.label}
          </div>
        )}
        
        <div className="workflow-node__actions">
          {canAddChildren && (
            <button
              ref={buttonRef}
              className="workflow-node__add-btn"
              onClick={() => setShowAddMenu(!showAddMenu)}
              title="Add node"
            >
              +
            </button>
          )}
          {canDelete && (
            <button
              className="workflow-node__delete-btn"
              onClick={() => onDeleteNode(node.id)}
              title="Delete node"
            >
              ×
            </button>
          )}
        </div>

        {showAddMenu && canAddChildren && (
          <div ref={menuRef} className="workflow-node__menu">
            {node.type === 'branch' ? (
              <>
                {node.branchLabels?.map((label, idx) => (
                  <div key={idx} className="workflow-node__menu-section">
                    <div className="workflow-node__menu-branch-label">{label}</div>
                    <button onClick={() => { onAddNode(node.id, 'action', idx); setShowAddMenu(false); }}>
                      Add Action
                    </button>
                    <button onClick={() => { onAddNode(node.id, 'branch', idx); setShowAddMenu(false); }}>
                      Add Branch
                    </button>
                    <button onClick={() => { onAddNode(node.id, 'end', idx); setShowAddMenu(false); }}>
                      Add End
                    </button>
                  </div>
                ))}
              </>
            ) : (
              <>
                <button onClick={() => { onAddNode(node.id, 'action'); setShowAddMenu(false); }}>
                  Add Action
                </button>
                <button onClick={() => { onAddNode(node.id, 'branch'); setShowAddMenu(false); }}>
                  Add Branch
                </button>
                <button onClick={() => { onAddNode(node.id, 'end'); setShowAddMenu(false); }}>
                  Add End
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {node.children.length > 0 && (
        <div className="workflow-node__children">
          {node.children.map((child, index) => (
            <WorkflowNode
              key={child.id}
              node={child}
              onAddNode={onAddNode}
              onDeleteNode={onDeleteNode}
              onUpdateLabel={onUpdateLabel}
              level={level + 1}
              branchIndex={index}
              branchLabel={node.type === 'branch' ? node.branchLabels?.[index] : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
};

