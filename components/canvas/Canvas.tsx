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

function Flow() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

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
      import("./ExecutionEngine").then(({ WorkflowEngine }) => {
        const engine = new WorkflowEngine(nodes, edges);
        
        engine.runWorkflow((id, status, output) => {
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
  }, [nodes, edges, setNodes]);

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
