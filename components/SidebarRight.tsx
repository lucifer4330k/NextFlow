"use client";

import React, { useState } from "react";
import styles from "./SidebarRight.module.css";
import { History, Play, CheckCircle2, XCircle, Clock } from "lucide-react";

export default function SidebarRight() {
  const [isExpanded, setIsExpanded] = useState(false);

  // Mock data for UI development
  const mockHistory = [
    { id: "1", status: "success", time: "2m ago", duration: "4.2s" },
    { id: "2", status: "failed", time: "1h ago", duration: "1.1s" },
    { id: "3", status: "success", time: "3h ago", duration: "12.5s" },
  ];

  return (
    <aside className={`${styles.sidebar} ${isExpanded ? styles.expanded : styles.collapsed}`}>
      <div className={styles.header} onClick={() => setIsExpanded(!isExpanded)}>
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
          {mockHistory.map((run) => (
            <div key={run.id} className={styles.historyItem}>
              <div className={styles.statusIcon}>
                {run.status === "success" ? (
                  <CheckCircle2 size={16} color="var(--success)" />
                ) : (
                  <XCircle size={16} color="var(--danger)" />
                )}
              </div>
              <div className={styles.details}>
                <div className={styles.runTitle}>Run {run.id}</div>
                <div className={styles.meta}>
                  <Clock size={12} /> {run.time} • {run.duration}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Global Run Button area at the bottom */}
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
