import React, { useState } from "react";
import { Handle, Position } from "reactflow";
import NodeWrapper from "./NodeWrapper";
import styles from "./FilterNode.module.css";
import { Crop } from "lucide-react";

export default function CropNode({ id, data, selected }: any) {
  const [params, setParams] = useState({ x: 0, y: 0, w: 100, h: 100 });
  const isExecuting = data.isExecuting || false;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setParams({ ...params, [e.target.name]: Number(e.target.value) });
  };

  return (
    <NodeWrapper id={id} selected={selected} type="cropImageNode" title="Crop Image" isExecuting={isExecuting}>
      <div className={styles.container}>
        <div className={styles.handleRow}>
          <span className={styles.handleLabel}>Image URL</span>
          <Handle type="target" position={Position.Left} id="image_url" className={styles.handleTarget} />
        </div>

        <div className={styles.controls}>
          <div className={styles.inputGroup}>
            <label>X %</label>
            <input type="number" name="x" value={params.x} onChange={handleChange} min={0} max={100} />
          </div>
          <div className={styles.inputGroup}>
            <label>Y %</label>
            <input type="number" name="y" value={params.y} onChange={handleChange} min={0} max={100} />
          </div>
          <div className={styles.inputGroup}>
            <label>W %</label>
            <input type="number" name="w" value={params.w} onChange={handleChange} min={1} max={100} />
          </div>
          <div className={styles.inputGroup}>
            <label>H %</label>
            <input type="number" name="h" value={params.h} onChange={handleChange} min={1} max={100} />
          </div>
        </div>

        <Handle type="source" position={Position.Right} id="output" className={styles.handleSource} />
      </div>
    </NodeWrapper>
  );
}
