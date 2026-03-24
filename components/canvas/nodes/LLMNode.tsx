import React, { useState } from "react";
import { Handle, Position } from "reactflow";
import NodeWrapper from "./NodeWrapper";
import styles from "./LLMNode.module.css";
import { Cpu } from "lucide-react";

export default function LLMNode({ id, data, selected }: any) {
  const [model, setModel] = useState(data.model || "gemini-1.5-flash");
  const [output, setOutput] = useState<string | null>(data.output || null);
  const isExecuting = data.isExecuting || false;

  return (
    <NodeWrapper id={id} selected={selected} type="llmNode" title="Run Any LLM" isExecuting={isExecuting}>
      <div className={styles.container}>
        {/* Input Handles */}
        <div className={styles.handleRow}>
          <span className={styles.handleLabel}>System Prompt</span>
          <Handle type="target" position={Position.Left} id="system_prompt" className={styles.handleTarget} style={{ top: 15 }} />
        </div>
        <div className={styles.handleRow}>
          <span className={styles.handleLabel}>User Message</span>
          <Handle type="target" position={Position.Left} id="user_message" className={styles.handleTarget} style={{ top: 40 }} />
        </div>
        <div className={styles.handleRow}>
          <span className={styles.handleLabel}>Images (Multi)</span>
          <Handle type="target" position={Position.Left} id="images" className={styles.handleTarget} style={{ top: 65 }} />
        </div>

        {/* Model Selector */}
        <div className={styles.selectWrapper}>
          <select value={model} onChange={(e) => setModel(e.target.value)} className={styles.select}>
            <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
            <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
          </select>
        </div>

        {/* Inline Output Display */}
        {output && <div className={styles.outputBox}>{output}</div>}
        {isExecuting && !output && (
          <div className={styles.loadingBox}>
            <Cpu className={styles.spin} size={16} /> Running...
          </div>
        )}

        {/* Output Handle */}
        <Handle type="source" position={Position.Right} id="output" className={styles.handleSource} />
      </div>
    </NodeWrapper>
  );
}
