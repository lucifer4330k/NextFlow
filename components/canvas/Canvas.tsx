"use client";

import React, { useCallback, useRef, useState, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  ReactFlowProvider,
  ReactFlowInstance,
} from "reactflow";
import "reactflow/dist/style.css";
import styles from "./Canvas.module.css";
import TextNode from "./nodes/TextNode";
import UploadNode from "./nodes/UploadNode";
import LLMNode from "./nodes/LLMNode";
import CropNode from "./nodes/CropNode";
import ExtractNode from "./nodes/ExtractNode";

const initialNodes: Node<any>[] = [
  // Branch A
  { id: "img1", type: "uploadImageNode", data: { url: "https://example.com/product.jpg" }, position: { x: 50, y: 200 } },
  { id: "crop1", type: "cropImageNode", data: {}, position: { x: 350, y: 200 } },
  { id: "sys1", type: "textNode", data: { text: "You are a product analyst. Describe this product in 2 sentences." }, position: { x: 50, y: 50 } },
  { id: "msg1", type: "textNode", data: { text: "What is shown in this image?" }, position: { x: 350, y: 50 } },
  { id: "llm1", type: "llmNode", data: { model: "gemini-1.5-flash" }, position: { x: 650, y: 50 } },
  
  // Branch B
  { id: "vid1", type: "uploadVideoNode", data: { url: "https://example.com/demo.mp4" }, position: { x: 50, y: 450 } },
  { id: "ext1", type: "extractFrameNode", data: { timestamp: "50%" }, position: { x: 350, y: 450 } },
  
  // Convergence
  { id: "sys2", type: "textNode", data: { text: "You are a social media manager. Create a tweet-length marketing post." }, position: { x: 650, y: 450 } },
  { id: "llm2", type: "llmNode", data: { model: "gemini-1.5-pro" }, position: { x: 1000, y: 200 } },
];

const initialEdges: Edge[] = [
  // Branch A edges
  { id: "e1", source: "img1", sourceHandle: "output", target: "crop1", targetHandle: "image_url", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: "e2", source: "crop1", sourceHandle: "output", target: "llm1", targetHandle: "images", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: "e3", source: "sys1", sourceHandle: "output", target: "llm1", targetHandle: "system_prompt", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: "e4", source: "msg1", sourceHandle: "output", target: "llm1", targetHandle: "user_message", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  
  // Branch B edges
  { id: "e5", source: "vid1", sourceHandle: "output", target: "ext1", targetHandle: "video_url", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  
  // Convergence edges
  { id: "e6", source: "llm1", sourceHandle: "output", target: "llm2", targetHandle: "user_message", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: "e7", source: "sys2", sourceHandle: "output", target: "llm2", targetHandle: "system_prompt", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: "e8", source: "crop1", sourceHandle: "output", target: "llm2", targetHandle: "images", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: "e9", source: "ext1", sourceHandle: "output", target: "llm2", targetHandle: "images", animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
];

import { Panel } from "reactflow";
import { Save, Download, Upload, Play, Trash2, Copy } from "lucide-react";

function Flow() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Top Toolbar Handlers
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/workflow", {
        method: "POST",
        body: JSON.stringify({ name: "Untitled Workflow", nodes, edges }),
      });
      const data = await res.json();
      if (data.id) setWorkflowId(data.id);
    } catch (e) {
      console.error(e);
    }
    setIsSaving(false);
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ nodes, edges }));
    const a = document.createElement('a');
    a.setAttribute("href", dataStr);
    a.setAttribute("download", "canvas-backup.json");
    a.click();
  };

  const handleClear = () => {
    if (confirm("Are you sure you want to clear the canvas?")) {
      setNodes([]);
      setEdges([]);
      setWorkflowId(null);
    }
  };

  const handleCopyResults = () => {
    // Collect all LLM Node outputs
    const outputs = nodes.filter(n => n.type === "llmNode" && n.data.output).map(n => n.data.output).join("\n\n");
    if (outputs) navigator.clipboard.writeText(outputs);
    else alert("No LLM outputs to copy yet!");
  };

  const nodeTypes = React.useMemo(() => ({
    textNode: TextNode,
    uploadImageNode: UploadNode,
    uploadVideoNode: UploadNode,
    llmNode: LLMNode,
    cropImageNode: CropNode,
    extractFrameNode: ExtractNode,
  }), []);

  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: 'var(--accent-color)', strokeWidth: 2 } }, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowInstance) return;

      const type = event.dataTransfer.getData("application/reactflow");
      if (typeof type === "undefined" || !type) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: `node_${Date.now()}`,
        type,
        position,
        data: { label: `${type} node` },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  useEffect(() => {
    const handleRunWorkflow = () => {
      if (!workflowId) {
        alert("Please explicitly click 'Save' on the toolbar before running (required for logging execution history).");
        return;
      }

      import("./ExecutionEngine").then(({ WorkflowEngine }) => {
        const engine = new WorkflowEngine(nodes, edges);
        
        engine.runWorkflow(workflowId, (id, status, output) => {
          setNodes((nds) =>
            nds.map((n) => {
              if (n.id === id) {
                // Update specific execution statuses
                return {
                  ...n,
                  data: {
                    ...n.data,
                    isExecuting: status === "running",
                    url: output || n.data.url, // Push output URL for media
                    output: output || n.data.output, 
                  },
                };
              }
              return n;
            })
          );
        });
      });
    };

    window.addEventListener("run-workflow", handleRunWorkflow);
    return () => window.removeEventListener("run-workflow", handleRunWorkflow);
  }, [nodes, edges, setNodes, workflowId]);

  return (
    <div className={styles.canvasContainer} ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={2}
          color="var(--border-color)"
        />
        
        <Panel position="top-center" className={styles.toolbarPanel}>
          <div className={styles.toolbarGroup}>
            <button onClick={handleSave} disabled={isSaving} title="Save to DB">
              <Save size={16} /> {isSaving ? "Saving..." : "Save"}
            </button>
            <button onClick={handleExport} title="Export JSON">
              <Download size={16} /> Export
            </button>
            <button title="Import JSON" onClick={() => document.getElementById("importFile")?.click()}>
              <Upload size={16} /> Import
              <input 
                id="importFile" type="file" style={{ display: 'none' }} accept=".json" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                     try {
                       const { nodes: parsedNodes, edges: parsedEdges } = JSON.parse(ev.target?.result as string);
                       setNodes(parsedNodes || []);
                       setEdges(parsedEdges || []);
                     } catch(e) { alert("Invalid JSON file"); }
                  };
                  reader.readAsText(file);
                }} 
              />
            </button>
            <div className={styles.divider} />
            <button onClick={() => window.dispatchEvent(new Event("run-workflow"))} className={styles.primaryBtn} title="Execute Workflow">
              <Play size={16} /> Run All
            </button>
            <button onClick={handleClear} className={styles.dangerBtn} title="Clear Canvas">
              <Trash2 size={16} /> Clear
            </button>
            <div className={styles.divider} />
            <button onClick={handleCopyResults} title="Copy LLM Outputs">
              <Copy size={16} /> Copy Run Results
            </button>
          </div>
        </Panel>

        <Controls
          style={{
            backgroundColor: "var(--panel-bg)",
            fill: "var(--text-secondary)",
            border: "1px solid var(--border-color)",
          }}
        />
        <MiniMap
          style={{
            backgroundColor: "var(--panel-bg)",
          }}
          maskColor="rgba(15, 15, 17, 0.8)"
          nodeColor="var(--accent-color)"
          maskStrokeColor="transparent"
        />
      </ReactFlow>
    </div>
  );
}

export default function Canvas() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}
