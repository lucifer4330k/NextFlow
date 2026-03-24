import React, { useState } from "react";
import { Handle, Position } from "reactflow";
import NodeWrapper from "./NodeWrapper";
import styles from "./TextNode.module.css";

export default function TextNode({ id, data, selected }: any) {
  const [text, setText] = useState(data.text || "");

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    // TODO: Update node data in React Flow state
  };

  return (
    <NodeWrapper id={id} selected={selected} type="textNode" title="Text">
      <div className={styles.container}>
        <textarea
          className={styles.textarea}
          placeholder="Type something..."
          value={text}
          onChange={handleChange}
        />
        <Handle
          type="source"
          position={Position.Right}
          className={styles.handle}
          id="output"
        />
      </div>
    </NodeWrapper>
  );
}
