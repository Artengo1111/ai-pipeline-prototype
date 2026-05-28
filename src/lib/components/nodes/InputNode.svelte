<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  export let data: {
    label: string;
    description: string;
    icon: string;
    outputs: string[];
    onUpload?: () => void;
    onClearFile?: () => void;
  };

  let uploadedFile: { name: string; size: string; icon: string } | null = null;
  let uploading = false;

  function simulateUpload() {
    if (uploadedFile || uploading) return;
    uploading = true;
    setTimeout(() => {
      uploadedFile = { name: 'kalkulyaciya_2025.xlsx', size: '148 KB', icon: '📊' };
      uploading = false;
      data.onUpload?.();
    }, 900);
  }

  function clearFile() {
    uploadedFile = null;
    data.onClearFile?.();
  }
</script>

<div class="in-node" class:has-file={!!uploadedFile}>
  <div class="in-header">
    <span class="in-icon">{data.icon}</span>
    <div class="in-header-text">
      <div class="in-title">{data.label}</div>
      <span class="badge badge-input">Input</span>
    </div>

    <button
      class="upload-btn"
      class:uploaded={!!uploadedFile}
      class:loading={uploading}
      title={uploadedFile ? 'Файл загружен' : 'Загрузить файл'}
      on:click|stopPropagation={simulateUpload}
    >
      {#if uploading}
        <svg class="spin-icon" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="2"
            stroke-dasharray="24" stroke-dashoffset="8" stroke-linecap="round"/>
        </svg>
      {:else if uploadedFile}
        <svg viewBox="0 0 16 16" fill="none">
          <path d="M3 8l3.5 3.5L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      {:else}
        <svg viewBox="0 0 16 16" fill="none">
          <path d="M8 11V4M8 4L5.5 6.5M8 4l2.5 2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M3 13h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      {/if}
    </button>
  </div>

  <div class="in-desc">{data.description}</div>

  {#if uploadedFile}
    <div class="file-chip">
      <span class="file-chip-icon">{uploadedFile.icon}</span>
      <div class="file-chip-info">
        <div class="file-chip-name" title={uploadedFile.name}>{uploadedFile.name}</div>
        <div class="file-chip-size">{uploadedFile.size}</div>
      </div>
      <button class="file-chip-remove" on:click|stopPropagation={clearFile} title="Убрать файл">✕</button>
    </div>
  {:else}
    <div class="in-output">→ {data.outputs[0]}</div>
  {/if}

  <Handle type="source" position={Position.Right} id="output" />
</div>

<style>
  .in-node {
    position: relative;
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    padding: 12px;
    width: 218px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04);
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .in-node:hover { border-color: #cbd5e1; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .in-node.has-file { border-color: #a5b4fc; }

  .in-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .in-icon { font-size: 18px; flex-shrink: 0; }
  .in-header-text { flex: 1; min-width: 0; }
  .in-title { font-size: 12px; font-weight: 600; color: #1e293b; margin-bottom: 3px; line-height: 1.3; }
  .in-desc { font-size: 10px; color: #94a3b8; margin-bottom: 8px; line-height: 1.4; }

  /* Upload button */
  .upload-btn {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    border: 1.5px solid #e2e8f0;
    background: #f8fafc;
    color: #94a3b8;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: all 0.15s;
  }
  .upload-btn svg { width: 12px; height: 12px; }
  .upload-btn:hover {
    border-color: #a5b4fc;
    background: #eef2ff;
    color: #4f46e5;
  }
  .upload-btn.uploaded {
    border-color: #86efac;
    background: #f0fdf4;
    color: #16a34a;
    cursor: default;
  }
  .upload-btn.loading {
    border-color: #a5b4fc;
    background: #eef2ff;
    color: #4f46e5;
    cursor: default;
  }
  .spin-icon { animation: spinIcon 0.8s linear infinite; }
  @keyframes spinIcon {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }

  /* File chip */
  .file-chip {
    display: flex;
    align-items: center;
    gap: 7px;
    background: #f5f3ff;
    border: 1px solid #ddd6fe;
    border-radius: 7px;
    padding: 6px 8px;
  }
  .file-chip-icon { font-size: 16px; flex-shrink: 0; }
  .file-chip-info { flex: 1; min-width: 0; }
  .file-chip-name {
    font-size: 10px;
    font-weight: 600;
    color: #3730a3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 120px;
  }
  .file-chip-size { font-size: 9px; color: #7c3aed; opacity: 0.7; margin-top: 1px; }
  .file-chip-remove {
    flex-shrink: 0;
    background: none;
    border: none;
    cursor: pointer;
    color: #a78bfa;
    font-size: 10px;
    padding: 2px;
    line-height: 1;
    border-radius: 3px;
    transition: color 0.15s, background 0.15s;
  }
  .file-chip-remove:hover { color: #7c3aed; background: #ede9fe; }

  .in-output {
    font-size: 10px;
    color: #64748b;
    background: #f1f5f9;
    border-radius: 4px;
    padding: 3px 7px;
    display: inline-block;
  }

</style>
