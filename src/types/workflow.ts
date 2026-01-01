export type NodeType = 'start' | 'action' | 'branch' | 'end';

export interface WorkflowNode {
  id: string;
  type: NodeType;
  label: string;
  children: WorkflowNode[];
  // For branch nodes, track which branch each child belongs to
  branchLabels?: string[];
}

export interface WorkflowState {
  root: WorkflowNode;
}

export interface HistoryState {
  past: WorkflowState[];
  present: WorkflowState;
  future: WorkflowState[];
}

