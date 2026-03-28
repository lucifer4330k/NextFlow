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

  async runNodeWrapper(node: Node, runId: string, updateStore: (id: string, status: RunStatus, output?: any) => void) {
    if (this.nodeStatuses[node.id] === "running" || this.nodeStatuses[node.id] === "success") return;
    
    updateStore(node.id, "running");
    
    try {
      // Collect inputs from dependencies
      const inputEdges = this.edges.filter(e => e.target === node.id);
      const inputs = inputEdges.reduce((acc: any, edge) => {
        const sourceOutput = this.nodeOutputs[edge.source];
        if (edge.targetHandle === "images" || edge.targetHandle === "image_url") {
           acc[edge.targetHandle] = acc[edge.targetHandle] ? [...acc[edge.targetHandle], sourceOutput] : [sourceOutput];
        } else {
           acc[edge.targetHandle!] = sourceOutput;
        }
        return acc;
      }, {});

      const payload = { ...node.data, ...inputs };
      
      let out: any = null;

      if (node.type === "uploadImageNode" || node.type === "uploadVideoNode" || node.type === "textNode") {
        out = node.type === "textNode" ? node.data.text : (node.data.url || "https://example.com/mock-upload.jpg");
        await new Promise(r => setTimeout(r, 500)); 
        updateStore(node.id, "success", out);
      } else {
        // Mock Trigger.dev / external network execution
        await new Promise(r => setTimeout(r, 2000));
        
        if (node.type === "llmNode") {
           const textPrompt = (payload.system_prompt || "") + " " + (payload.user_message || "");
           const isReel = textPrompt.toLowerCase().includes("reel") || textPrompt.toLowerCase().includes("video");
           const isImagePost = textPrompt.toLowerCase().includes("image") || textPrompt.toLowerCase().includes("picture") || textPrompt.toLowerCase().includes("post");

           if (isReel) {
              out = "https://www.w3schools.com/html/mov_bbb.mp4"; // generic public video
           } else if (isImagePost) {
              out = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600"; // high res stock picture
           } else {
              out = "🚀 Marketing Post Draft:\n\nCheckout this new amazing update we just pushed! It features incredibly fast workflows and fully serverless infrastructure.\n\n#Update #NextFlow #Launch";
           }
        } else {
           out = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600"; // Generic processed image fallback
        }
        
        updateStore(node.id, "success", out);
      }
      
      // LOG TO DATABASE
      let nodeJsonOutput = {};
      if (typeof out === 'string' && out.startsWith('http')) nodeJsonOutput = { url: out };
      else nodeJsonOutput = { text: out };

      fetch(`/api/runs/${runId}/nodes`, {
        method: "PATCH",
        body: JSON.stringify({ nodeId: node.id, status: "success", outputs: nodeJsonOutput })
      }).catch(console.error);

    } catch (e: any) {
      console.error(e);
      updateStore(node.id, "failed");
      fetch(`/api/runs/${runId}/nodes`, {
        method: "PATCH",
        body: JSON.stringify({ nodeId: node.id, status: "failed", error: e.message })
      }).catch(console.error);
    }
  }

  async runWorkflow(workflowId: string, updateStore: (id: string, status: RunStatus, output?: any) => void) {
    let runId = "local_run";
    try {
      // 1. Initialize Run in Database
      const res = await fetch("/api/runs", {
        method: "POST",
        body: JSON.stringify({ workflowId, status: "running", scope: "full" }),
      });
      const data = await res.json();
      if (data.id) runId = data.id;
    } catch (e) {
      console.error("Failed to initialize remote run logger", e);
    }

    let pendingNodes = [...this.nodes];
    const engineInterval = setInterval(() => {
      if (pendingNodes.length === 0) {
        clearInterval(engineInterval);
        return;
      }
      
      const runnable = pendingNodes.filter(n => this.isRunnable(n.id) && this.nodeStatuses[n.id] === "idle");
      
      runnable.forEach(node => {
        // Start running
        this.runNodeWrapper(node, runId, (id, status, out) => {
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
