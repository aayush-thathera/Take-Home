import { useState, useCallback } from 'react';
import { WorkflowState, HistoryState } from '../types/workflow';

const cloneState = (state: WorkflowState): WorkflowState => {
  const cloneNode = (node: any): any => ({
    ...node,
    children: node.children.map(cloneNode),
    branchLabels: node.branchLabels ? [...node.branchLabels] : undefined,
  });
  return {
    root: cloneNode(state.root),
  };
};

export const useUndoRedo = (initialState: WorkflowState) => {
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    present: initialState,
    future: [],
  });

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    if (!canUndo) return;

    setHistory((prev) => {
      const previous = prev.past[prev.past.length - 1];
      const newPast = prev.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, [canUndo]);

  const redo = useCallback(() => {
    if (!canRedo) return;

    setHistory((prev) => {
      const next = prev.future[0];
      const newFuture = prev.future.slice(1);
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: newFuture,
      };
    });
  }, [canRedo]);

  const updateState = useCallback((newState: WorkflowState) => {
    setHistory((prev) => ({
      past: [...prev.past, prev.present],
      present: cloneState(newState),
      future: [], // Clear future when new action is performed
    }));
  }, []);

  return {
    currentState: history.present,
    canUndo,
    canRedo,
    undo,
    redo,
    updateState,
  };
};

