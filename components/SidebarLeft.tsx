"use client";

import React, { useState } from "react";
import styles from "./SidebarLeft.module.css";
import { Type, Image as ImageIcon, Video, Cpu, Crop, Scissors } from "lucide-react";

export const NODE_TYPES = [
  { type: "textNode", label: "Text Node", icon: <Type size={18} /> },
  { type: "uploadImageNode", label: "Upload Image", icon: <ImageIcon size={18} /> },
  { type: "uploadVideoNode", label: "Upload Video", icon: <Video size={18} /> },
  { type: "llmNode", label: "Run Any LLM", icon: <Cpu size={18} /> },
  { type: "cropImageNode", label: "Crop Image", icon: <Crop size={18} /> },
  { type: "extractFrameNode", label: "Extract Frame", icon: <Scissors size={18} /> },
];

export default function SidebarLeft() {
  const [isExpanded, setIsExpanded] = useState(true);

  const onDragStart = (event: React.DragEvent<HTMLDivElement>, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className={`${styles.sidebar} ${isExpanded ? styles.expanded : styles.collapsed}`}>
      <div className={styles.header} onClick={() => setIsExpanded(!isExpanded)}>
        <span className={styles.title}>{isExpanded ? "Nodes" : ""}</span>
        <button className={styles.toggleBtn}>
          {isExpanded ? "«" : "»"}
        </button>
      </div>

      <div className={styles.nodeList}>
        {NODE_TYPES.map((node) => (
          <div
            key={node.type}
            className={styles.nodeItem}
            draggable
            onDragStart={(e) => onDragStart(e, node.type)}
            title={node.label}
          >
            <div className={styles.iconWrapper}>{node.icon}</div>
            {isExpanded && <span className={styles.nodeLabel}>{node.label}</span>}
          </div>
        ))}
      </div>
    </aside>
  );
}
