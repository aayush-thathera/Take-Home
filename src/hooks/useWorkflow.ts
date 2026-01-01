import { useState, useCallback, useRef } from 'react';
import { WorkflowNode, WorkflowState, NodeType } from '../types/workflow';

const generateId = () => `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const createInitialState = (): WorkflowState => ({
  root: {
    id: 'start',
    type: 'start',
    label: 'Start',
    children: [],
  },
});

export const useWorkflow = (externalState?: WorkflowState) => {
  const [state, setState] = useState<WorkflowState>(externalState || createInitialState());
  const stateRef = useRef(state);
  stateRef.current = externalState !== undefined ? externalState : state;

  const findNode = useCallback((nodeId: string, node: WorkflowNode = stateRef.current.root): WorkflowNode | null => {
    if (node.id === nodeId) return node;
    for (const child of node.children) {
      const found = findNode(nodeId, child);
      if (found) return found;
    }
    return null;
  }, []);

  const findParent = useCallback((nodeId: string, node: WorkflowNode = stateRef.current.root, parent: WorkflowNode | null = null): { node: WorkflowNode; parent: WorkflowNode | null } | null => {
    if (node.id === nodeId) return { node, parent };
    for (const child of node.children) {
      const found = findParent(nodeId, child, node);
      if (found) return found;
    }
    return null;
  }, []);

  // Helper function to clone a node recursively
  const cloneNode = (node: WorkflowNode): WorkflowNode => {
    return {
      ...node,
      children: node.children.map(cloneNode),
      branchLabels: node.branchLabels ? [...node.branchLabels] : undefined,
    };
  };

  const updateNodeInTree = useCallback((nodeId: string, updater: (node: WorkflowNode) => WorkflowNode): WorkflowState => {
    const currentState = stateRef.current;
    const updateRecursive = (node: WorkflowNode): WorkflowNode => {
      if (node.id === nodeId) {
        return updater(node);
      }
      return {
        ...node,
        children: node.children.map(updateRecursive),
      };
    };
    return {
      root: updateRecursive(currentState.root),
    };
  }, []);

  const addNode = useCallback((parentId: string, nodeType: NodeType, branchIndex?: number) => {
    const newNode: WorkflowNode = {
      id: generateId(),
      type: nodeType,
      label: nodeType === 'branch' ? 'Condition' : nodeType === 'end' ? 'End' : 'Action',
      children: [],
      branchLabels: nodeType === 'branch' ? ['True', 'False'] : undefined,
    };

    setState((prevState) => {
      const updateRecursive = (node: WorkflowNode): WorkflowNode => {
        if (node.id === parentId) {
          const newChildren = [...node.children];
          if (branchIndex !== undefined) {
            // Insert at specific branch position
            newChildren.splice(branchIndex, 0, newNode);
          } else {
            // Add as first child (for action nodes)
            newChildren.push(newNode);
          }
          return {
            ...node,
            children: newChildren,
          };
        }
        return {
          ...node,
          children: node.children.map(updateRecursive),
        };
      };
      const newState = {
        root: updateRecursive(prevState.root),
      };
      stateRef.current = newState;
      return newState;
    });
  }, []);

  const deleteNode = useCallback((nodeId: string) => {
    if (nodeId === 'start') return; // Cannot delete start node

    setState((prevState) => {
      const parentInfo = findParent(nodeId, prevState.root);
      if (!parentInfo) return prevState;

      const { node: nodeToDelete, parent } = parentInfo;
      if (!parent) return prevState;

      const updateRecursive = (node: WorkflowNode): WorkflowNode => {
        if (node.id === parent.id) {
          // Remove the deleted node and connect its children to parent
          const newChildren = node.children
            .filter((child) => child.id !== nodeId)
            .concat(nodeToDelete.children);
          
          return {
            ...node,
            children: newChildren,
          };
        }
        return {
          ...node,
          children: node.children.map(updateRecursive),
        };
      };
      const newState = {
        root: updateRecursive(prevState.root),
      };
      stateRef.current = newState;
      return newState;
    });
  }, [findParent]);

  const updateNodeLabel = useCallback((nodeId: string, label: string) => {
    setState((_prevState) => {
      const newState = updateNodeInTree(nodeId, (node) => ({ ...node, label }));
      stateRef.current = newState;
      return newState;
    });
  }, [updateNodeInTree]);

  const setWorkflowState = useCallback((newState: WorkflowState) => {
    setState(newState);
    stateRef.current = newState;
  }, []);

  return {
    state,
    addNode,
    deleteNode,
    updateNodeLabel,
    findNode,
    findParent,
    setWorkflowState,
  };
};

