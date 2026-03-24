import React, { useState, useRef } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import NodeWrapper from "./NodeWrapper";
import styles from "./UploadNode.module.css";
import { UploadCloud } from "lucide-react";

export default function UploadNode({ id, data, selected, type }: NodeProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(data.url || null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isVideo = type === "uploadVideoNode";

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show immediate local preview
    const objectUrl = URL.createObjectURL(file);
    setFileUrl(objectUrl);
    setIsUploading(true);

    if (process.env.NEXT_PUBLIC_TRANSLOADIT_AUTH_KEY) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("params", JSON.stringify({
          auth: { key: process.env.NEXT_PUBLIC_TRANSLOADIT_AUTH_KEY },
          steps: { store: { use: ":original", robot: "/file/filter" } }
        }));

        // 1. Send file payload directly to Transloadit Client-Side
        const res = await fetch("https://api2.transloadit.com/assemblies", {
          method: "POST",
          body: formData,
        });
        
        const assemblyData = await res.json();
        const assemblyUrl = assemblyData.assembly_ssl_url;

        // 2. Poll the provided assembly URL until Transloadit finishes the job
        let isDone = false;
        let finalUrl = "";
        while (!isDone) {
          await new Promise(r => setTimeout(r, 1000));
          const pollRes = await fetch(assemblyUrl);
          const pollData = await pollRes.json();
          
          if (pollData.ok === "ASSEMBLY_COMPLETED") {
            isDone = true;
            finalUrl = pollData.results.store[0].ssl_url;
          } else if (pollData.error) {
            throw new Error(pollData.error);
          }
        }

        // 3. Inject CDN link into Node payload and UI
        setFileUrl(finalUrl);
        data.url = finalUrl;
        setIsUploading(false);
      } catch (err) {
        console.error("Transloadit Fetch Error:", err);
        setIsUploading(false);
      }
    } else {
      setTimeout(() => {
        data.url = objectUrl;
        setIsUploading(false);
      }, 1500);
    }
  };

  return (
    <NodeWrapper
      id={id}
      selected={selected}
      type={type}
      title={isVideo ? "Upload Video" : "Upload Image"}
    >
      <div className={styles.container}>
        {!fileUrl ? (
          <div className={styles.uploadArea} onClick={handleUploadClick}>
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: "none" }} 
              accept={isVideo ? "video/*" : "image/*"}
              onChange={handleFileChange} 
            />
            <UploadCloud size={24} color="var(--text-secondary)" />
            <span>{isUploading ? "Uploading..." : `Click to choose ${isVideo ? "video" : "image"}`}</span>
          </div>
        ) : (
          <div className={styles.previewArea}>
            {isVideo ? (
              <video src={fileUrl} className={styles.previewMedia} controls />
            ) : (
              <img src={fileUrl} alt="Uploaded preview" className={styles.previewMedia} />
            )}
            <button className={styles.clearBtn} onClick={() => {
              setFileUrl(null);
              data.url = null;
            }}>
              Clear
            </button>
          </div>
        )}

        {isUploading && <div className={styles.loadingOverlay}>Uploading to Transloadit...</div>}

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
