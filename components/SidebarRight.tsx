"use client";

import React, { useState, useEffect } from "react";
import styles from "./SidebarRight.module.css";
import { History, Play, CheckCircle2, XCircle, Clock, ChevronLeft, Download, Copy, Loader2 } from "lucide-react";

export interface NodeRun {
  id: string;
  nodeId: string;
  status: string;
  outputs?: {
    url?: string;
    text?: string;
  };
}

export interface WorkflowRun {
  id: string;
  status: string;
  createdAt: string | Date;
  nodeRuns?: NodeRun[];
  workflow?: {
    name?: string;
  };
}

export default function SidebarRight() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [selectedRun, setSelectedRun] = useState<WorkflowRun | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isExpanded) return;
    const fetchRuns = async () => {
      try {
        if (runs.length === 0) setIsLoading(true);
        const res = await fetch("/api/runs");
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
           setRuns(data);
        } else {
           console.error("API Error fetching runs:", data);
           setRuns([]);
        }
      } catch (err) {
        console.error(err);
        setRuns([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRuns();
    // Poll for live status
    const interval = setInterval(fetchRuns, 4000);
    return () => clearInterval(interval);
  }, [isExpanded]);

  const handleExportRun = (run: WorkflowRun) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(run, null, 2));
    const a = document.createElement('a');
    a.setAttribute("href", dataStr);
    a.setAttribute("download", `nextflow-run-${run.id}.json`);
    a.click();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <aside className={`${styles.sidebar} ${isExpanded ? styles.expanded : styles.collapsed}`}>
      <div className={styles.header} onClick={() => {
        setIsExpanded(!isExpanded);
        setSelectedRun(null);
      }}>
        <button className={styles.toggleBtn}>
          {isExpanded ? "»" : "«"}
        </button>
        {isExpanded && (
          <div className={styles.titleArea}>
            <History size={16} />
            <span className={styles.title}>Run History</span>
          </div>
        )}
      </div>

      {isExpanded && (
        <div className={styles.historyList}>
          {isLoading && runs.length === 0 ? (
            <div style={{ padding: "20px", textAlign: "center", color: "var(--text-secondary)" }}>Loading history...</div>
          ) : selectedRun ? (
            <div className={styles.runDetails}>
               <button className={styles.backBtn} onClick={() => setSelectedRun(null)}>
                 <ChevronLeft size={16} /> Back
               </button>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                 <div className={styles.runTitle}>Run {selectedRun.id.slice(0, 6)}</div>
                 <button className={styles.actionBtn} onClick={() => handleExportRun(selectedRun)}>
                   <Download size={12} /> Export JSON
                 </button>
               </div>
               <div className={styles.meta} style={{ marginBottom: 12 }}>
                 Status: <strong>{selectedRun.status}</strong> • Nodes: {selectedRun.nodeRuns?.length || 0}
               </div>

               <div className={styles.nodeList}>
                 {selectedRun.nodeRuns?.map((node: NodeRun) => (
                   <div key={node.id} className={styles.nodeCard}>
                     <div className={styles.nodeHeader}>
                       <span>Node: {node.nodeId}</span>
                       <span>
                         {node.status === "success" ? <CheckCircle2 size={12} color="var(--success)" /> : <Clock size={12} color="var(--text-secondary)" />}
                         {" "}{node.status}
                       </span>
                     </div>
                     {node.outputs?.url && (
                       <div className={styles.outputPreview}>
                         {node.outputs.url.match(/\.(mp4|webm)$/i) ? (
                            <video src={node.outputs.url} className={styles.outputMedia} controls />
                         ) : (
                            <img src={node.outputs.url} alt="Result" className={styles.outputMedia} />
                         )}
                       </div>
                     )}
                     {node.outputs?.text && (
                       <div className={styles.textOutput}>{node.outputs.text}</div>
                     )}
                     
                     <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                       {node.outputs?.url && (
                         <a href={node.outputs.url} target="_blank" rel="noreferrer" className={styles.actionBtn} style={{ textDecoration: 'none' }}>Open File</a>
                       )}
                       {(node.outputs?.text || node.outputs?.url) && (
                         <button className={styles.actionBtn} onClick={() => handleCopy(node.outputs?.text || node.outputs?.url || "")}>
                           <Copy size={12} /> Copy
                         </button>
                       )}
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          ) : (
            runs.map((run) => (
              <div key={run.id} className={styles.historyItem} onClick={() => setSelectedRun(run)}>
                <div className={styles.statusIcon}>
                  {run.status === "success" ? (
                    <CheckCircle2 size={16} color="var(--success)" />
                  ) : run.status === "running" ? (
                    <Loader2 size={16} className="spin" color="var(--accent-color)" />
                  ) : (
                    <XCircle size={16} color="var(--danger)" />
                  )}
                </div>
                <div className={styles.details}>
                  <div className={styles.runTitle}>
                    {run.workflow?.name || "Untitled"} • {run.id.slice(0, 6)}
                  </div>
                  <div className={styles.meta}>
                    <Clock size={12} /> {new Date(run.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className={styles.stickyBottom}>
        {isExpanded ? (
          <button 
            className={styles.runAllBtn}
            onClick={() => window.dispatchEvent(new Event("run-workflow"))}
          >
            <Play size={16} fill="currentColor" /> Run Workflow
          </button>
        ) : (
          <button className={styles.runAllBtnIcon} title="Run Workflow">
            <Play size={18} fill="currentColor" />
          </button>
        )}
      </div>
    </aside>
  );
}
