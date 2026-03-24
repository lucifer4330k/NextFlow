"use client";

import React, { useRef } from "react";
import SidebarLeft from "@/components/SidebarLeft";
import SidebarRight from "@/components/SidebarRight";
import styles from "./WorkflowLayout.module.css";
import { UserButton, SignedIn } from "@clerk/nextjs";
import { Download, Upload } from "lucide-react";

export default function WorkflowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    // In a real implementation hooked to context, this grabs the graph JSON
    // We mock the download of a generic JSON here for the layout
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ nodes: [], edges: [] }));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "workflow.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={styles.container}>
      {/* Top Header strictly for Clerk Auth / user profile */}
      <header className={styles.header}>
        <div className={styles.logo}>NextFlow</div>
        <div style={{ flex: 1 }} />
        <div className={styles.actions}>
          <button className={styles.headerBtn} onClick={handleImportClick} title="Import JSON">
            <Upload size={16} /> Import
          </button>
          <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept=".json" />
          
          <button className={styles.headerBtn} onClick={handleExport} style={{ marginRight: '16px' }} title="Export JSON">
            <Download size={16} /> Export
          </button>

          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </header>

      <div className={styles.workspace}>
        <SidebarLeft />
        <main className={styles.mainCanvas}>{children}</main>
        <SidebarRight />
      </div>
    </div>
  );
}
