import { Node, Edge } from "reactflow";

export type RunStatus = "idle" | "running" | "success" | "failed";

export class WorkflowEngine {
  nodes: Node[];
  edges: Edge[];
  nodeStatuses: Record<string, RunStatus> = {};
  nodeOutputs: Record<string, any> = {};

  constructor(nodes: Node[], edges: Edge[]) {
    this.nodes = nodes;
    this.edges = edges;
    nodes.forEach(n => this.nodeStatuses[n.id] = "idle");
  }

  getDependencies(nodeId: string): string[] {
    return this.edges.filter(e => e.target === nodeId).map(e => e.source);
  }

  isRunnable(nodeId: string): boolean {
    const deps = this.getDependencies(nodeId);
    return deps.every(depId => this.nodeStatuses[depId] === "success");
  }

  async runNodeWrapper(node: Node, updateStore: (id: string, status: RunStatus, output?: any) => void) {
    if (this.nodeStatuses[node.id] === "running" || this.nodeStatuses[node.id] === "success") return;
    
    updateStore(node.id, "running");
    
    try {
      // Collect inputs from dependencies
      const inputEdges = this.edges.filter(e => e.target === node.id);
      const inputs = inputEdges.reduce((acc: any, edge) => {
        const sourceOutput = this.nodeOutputs[edge.source];
        // mapping handle IDs to payload properties
        // For LLM Node: handle id 'images' receives an array, 'user_message' receives string
        if (edge.targetHandle === "images" || edge.targetHandle === "image_url") {
           acc[edge.targetHandle] = acc[edge.targetHandle] ? [...acc[edge.targetHandle], sourceOutput] : [sourceOutput];
        } else {
           acc[edge.targetHandle!] = sourceOutput;
        }
        return acc;
      }, {});

      // Base payload configuration
      const payload = { ...node.data, ...inputs };
      
      let taskId = "";
      if (node.type === "llmNode") taskId = "run-llm";
      if (node.type === "cropImageNode") taskId = "crop-image";
      if (node.type === "extractFrameNode") {
        taskId = "extract-frame";
        payload.timestamp = payload.timestamp || "50%";
      }
      if (node.type === "uploadImageNode" || node.type === "uploadVideoNode" || node.type === "textNode") {
        // Output is immediate, no Trigger.dev task required
        let out = null;
        if (node.type === "textNode") out = node.data.text;
        else out = node.data.url || "https://example.com/mock-upload.jpg";
        
        await new Promise(r => setTimeout(r, 500)); // artifical delay
        updateStore(node.id, "success", out);
        return;
      }

      // Execute external task
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, payload }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);

      // In a real implementation: poll status using data.runId
      console.log(`Task ${taskId} triggered with runId ${data.runId}`);
      
      // Mock instant success for frontend prototype visually
      await new Promise(r => setTimeout(r, 3000));
      const mockOutput = node.type === "llmNode" 
            ? "Generated output from mock LLM." 
            : "https://example.com/mock-processed.jpg";
      
      updateStore(node.id, "success", mockOutput);

    } catch (e) {
      console.error(e);
      updateStore(node.id, "failed");
    }
  }

  async runWorkflow(updateStore: (id: string, status: RunStatus, output?: any) => void) {
    let pendingNodes = [...this.nodes];
    const engineInterval = setInterval(() => {
      if (pendingNodes.length === 0) {
        clearInterval(engineInterval);
        return;
      }
      
      const runnable = pendingNodes.filter(n => this.isRunnable(n.id) && this.nodeStatuses[n.id] === "idle");
      
      runnable.forEach(node => {
        // Start running
        this.runNodeWrapper(node, (id, status, out) => {
           this.nodeStatuses[id] = status;
           if (out) this.nodeOutputs[id] = out;
           updateStore(id, status, out);
           
           if (status === "success" || status === "failed") {
             pendingNodes = pendingNodes.filter(n => n.id !== id);
           }
        });
      });
      
    }, 500);
  }
}
