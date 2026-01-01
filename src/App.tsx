import { useEffect, useRef, useCallback } from 'react';
import { useWorkflow } from './hooks/useWorkflow';
import { useUndoRedo } from './hooks/useUndoRedo';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import { Toolbar } from './components/Toolbar';
import { WorkflowState } from './types/workflow';
import './App.css';

const initialState: WorkflowState = {
  root: {
    id: 'start',
    type: 'start',
    label: 'Start',
    children: [],
  },
};

function App() {
  const undoRedo = useUndoRedo(initialState);
  const workflow = useWorkflow(undoRedo.currentState);
  const isUndoRedoRef = useRef(false);
  const lastStateRef = useRef<WorkflowState>(undoRedo.currentState);

  // Sync workflow state when undo/redo changes
  useEffect(() => {
    if (isUndoRedoRef.current) {
      workflow.setWorkflowState(undoRedo.currentState);
      lastStateRef.current = undoRedo.currentState;
      isUndoRedoRef.current = false;
    }
  }, [undoRedo.currentState, workflow]);

  // Sync undo/redo when workflow state changes (but not from undo/redo)
  useEffect(() => {
    if (isUndoRedoRef.current) {
      return;
    }
    // Only update if state actually changed
    const stateStr = JSON.stringify(workflow.state);
    const lastStateStr = JSON.stringify(lastStateRef.current);
    if (stateStr !== lastStateStr) {
      undoRedo.updateState(workflow.state);
      lastStateRef.current = workflow.state;
    }
  }, [workflow.state, undoRedo]);

  const handleAddNode = useCallback((parentId: string, nodeType: any, branchIndex?: number) => {
    workflow.addNode(parentId, nodeType, branchIndex);
  }, [workflow]);

  const handleDeleteNode = useCallback((nodeId: string) => {
    workflow.deleteNode(nodeId);
  }, [workflow]);

  const handleUpdateLabel = useCallback((nodeId: string, label: string) => {
    workflow.updateNodeLabel(nodeId, label);
  }, [workflow]);

  const handleUndo = useCallback(() => {
    isUndoRedoRef.current = true;
    undoRedo.undo();
  }, [undoRedo]);

  const handleRedo = useCallback(() => {
    isUndoRedoRef.current = true;
    undoRedo.redo();
  }, [undoRedo]);

  const handleSave = () => {
    console.log('Workflow State:', JSON.stringify(workflow.state, null, 2));
    alert('Workflow saved to console! Check the browser console.');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if ((e.key === 'y') || (e.key === 'z' && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  return (
    <div className="app">
      <Toolbar
        onSave={handleSave}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={undoRedo.canUndo}
        canRedo={undoRedo.canRedo}
      />
      <WorkflowCanvas
        root={workflow.state.root}
        onAddNode={handleAddNode}
        onDeleteNode={handleDeleteNode}
        onUpdateLabel={handleUpdateLabel}
      />
    </div>
  );
}

export default App;

