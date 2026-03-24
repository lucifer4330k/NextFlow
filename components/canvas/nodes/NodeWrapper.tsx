import React from "react";
import styles from "./NodeWrapper.module.css";
import { Play, Trash2 } from "lucide-react";
import { useReactFlow } from "reactflow";

interface NodeWrapperProps {
  id: string;
  selected: boolean;
  type: string;
  title: string;
  children: React.ReactNode;
  isExecuting?: boolean;
}

export default function NodeWrapper({
  id,
  selected,
  type,
  title,
  children,
  isExecuting = false,
}: NodeWrapperProps) {
  const { setNodes, setEdges } = useReactFlow();

  const onDelete = () => {
    setNodes((nodes) => nodes.filter((n) => n.id !== id));
    setEdges((edges) => edges.filter((e) => e.source !== id && e.target !== id));
  };

  const onRunNode = () => {
    console.log(`Running node ${id}`);
    // Will be integrated with Trigger.dev task execution
  };

  return (
    <div
      className={`${styles.nodeWrapper} ${selected ? styles.selected : ""} ${
        isExecuting ? styles.executing : ""
      }`}
    >
      <div className={styles.header}>
        <div className={styles.dot} />
        <span className={styles.title}>{title}</span>

        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={onRunNode} title="Run this node">
            <Play size={14} />
          </button>
          <button className={styles.actionBtn} onClick={onDelete} title="Delete node">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className={styles.content}>{children}</div>
    </div>
  );
}
