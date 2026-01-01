import React from 'react';
import { WorkflowNode as NodeType, NodeType as Type } from '../types/workflow';
import { WorkflowNode } from './WorkflowNode';
import './WorkflowCanvas.css';

interface WorkflowCanvasProps {
  root: NodeType;
  onAddNode: (parentId: string, nodeType: Type, branchIndex?: number) => void;
  onDeleteNode: (nodeId: string) => void;
  onUpdateLabel: (nodeId: string, label: string) => void;
}

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  root,
  onAddNode,
  onDeleteNode,
  onUpdateLabel,
}) => {
  return (
    <div className="workflow-canvas">
      <div className="workflow-canvas__content">
        <WorkflowNode
          node={root}
          onAddNode={onAddNode}
          onDeleteNode={onDeleteNode}
          onUpdateLabel={onUpdateLabel}
          level={0}
        />
      </div>
    </div>
  );
};

