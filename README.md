# Workflow Builder

An interactive visual workflow builder application built with React and TypeScript.

## Features

### Core Requirements
- ✅ **Workflow Canvas**: Visual representation of workflow nodes with connection points
- ✅ **Node Types**: 
  - **Start**: Initial root node (cannot be deleted)
  - **Action**: Single step/task with one outgoing connection
  - **Branch**: Decision point with multiple outgoing connections (True/False branches)
  - **End**: Final step with no outgoing connections
- ✅ **Node Operations**:
  - Add new nodes (Action, Branch, or End) after any existing non-End node
  - Delete nodes (except Start) with automatic parent-child reconnection
  - Edit node labels by double-clicking
- ✅ **Visual Layout**: Tree/flow layout with visual connections between nodes

### Bonus Features
- ✅ **Save/Load**: Save workflow structure to console
- ✅ **Undo/Redo**: Full undo/redo functionality with keyboard shortcuts (Ctrl+Z, Ctrl+Y)
- ✅ **Interactive Node Creation**: Context-sensitive menu for adding nodes

## Technology Stack

- **React 18** with functional components and Hooks
- **TypeScript** for type safety
- **Vite** for fast development and building
- **CSS** for styling (no UI libraries)
- **CSS Transitions** for smooth animations

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Take-Home
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage

### Adding Nodes
1. Click the **+** button on any non-End node
2. Select the type of node to add (Action, Branch, or End)
3. For Branch nodes, choose which branch (True/False) to add the node to

### Editing Nodes
- Double-click any node's label to edit it
- Press Enter to save or Escape to cancel

### Deleting Nodes
- Click the **×** button on any node (except Start)
- The parent node will automatically connect to the deleted node's children

### Keyboard Shortcuts
- **Ctrl+Z** (or Cmd+Z on Mac): Undo
- **Ctrl+Y** (or Cmd+Shift+Z on Mac): Redo

### Saving Workflow
- Click the **Save** button in the toolbar
- The workflow structure will be logged to the browser console

## Project Structure

```
src/
├── components/          # React components
│   ├── WorkflowCanvas.tsx
│   ├── WorkflowCanvas.css
│   ├── WorkflowNode.tsx
│   ├── WorkflowNode.css
│   ├── Toolbar.tsx
│   └── Toolbar.css
├── hooks/              # Custom React hooks
│   ├── useWorkflow.ts  # Workflow state management
│   └── useUndoRedo.ts  # Undo/Redo functionality
├── types/              # TypeScript type definitions
│   └── workflow.ts
├── App.tsx             # Main application component
├── App.css
├── main.tsx            # Application entry point
└── index.css           # Global styles
```

## Data Model

The workflow is represented as a tree structure:

```typescript
interface WorkflowNode {
  id: string;
  type: 'start' | 'action' | 'branch' | 'end';
  label: string;
  children: WorkflowNode[];
  branchLabels?: string[]; // For branch nodes (e.g., ['True', 'False'])
}
```

## Deployment

### Vercel
1. Push your code to GitHub
2. Import the repository in Vercel
3. Vercel will automatically detect Vite and deploy

### Netlify
1. Push your code to GitHub
2. Import the repository in Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`

## License

This project is created as a take-home assignment.

