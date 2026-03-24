import React, { useState } from "react";
import { Handle, Position } from "reactflow";
import NodeWrapper from "./NodeWrapper";
import styles from "./FilterNode.module.css";
import { Scissors } from "lucide-react";

export default function ExtractNode({ id, data, selected }: any) {
  const [timestamp, setTimestamp] = useState<string>("50%");
  const isExecuting = data.isExecuting || false;

  return (
    <NodeWrapper id={id} selected={selected} type="extractFrameNode" title="Extract Frame" isExecuting={isExecuting}>
      <div className={styles.container}>
        <div className={styles.handleRow}>
          <span className={styles.handleLabel}>Video URL</span>
          <Handle type="target" position={Position.Left} id="video_url" className={styles.handleTarget} />
        </div>

        <div className={styles.controls} style={{ gridTemplateColumns: "1fr" }}>
          <div className={styles.inputGroup}>
            <label>Timestamp (sec or %)</label>
            <input 
              type="text" 
              value={timestamp} 
              onChange={(e) => setTimestamp(e.target.value)} 
              placeholder="e.g. 50% or 12.5" 
            />
          </div>
        </div>

        <Handle type="source" position={Position.Right} id="output" className={styles.handleSource} />
      </div>
    </NodeWrapper>
  );
}
