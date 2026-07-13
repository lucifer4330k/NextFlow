import React, { useState } from "react";
import { Handle, Position, useReactFlow } from "reactflow";
import NodeWrapper from "./NodeWrapper";
import styles from "./TextNode.module.css";

export default function TextNode({ id, data, selected }: any) {
  const [text, setText] = useState(data.text || "");
  const { setNodes } = useReactFlow();

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, text: e.target.value } };
        }
        return node;
      })
    );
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
