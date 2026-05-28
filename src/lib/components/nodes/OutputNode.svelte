<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  export let data: {
    title: string;
    excerpt: string;
    onView: () => void;
    onDownload: () => void;
  };
</script>

<div class="out-node">
  <Handle type="target" position={Position.Left} id="input" />
  <Handle type="source" position={Position.Right} id="output" />

  <div class="out-header">
    <span class="out-file-icon">📄</span>
    <div class="out-header-text">
      <div class="out-title">{data.title}</div>
      <span class="badge badge-output">Результат</span>
    </div>
  </div>

  <div class="out-excerpt">{data.excerpt}</div>

  <div class="out-actions">
    <button class="btn-view" on:click|stopPropagation={data.onView}>
      <span>👁</span> Просмотреть
    </button>
    <button class="btn-download" on:click|stopPropagation={data.onDownload}>
      <span>↓</span> Скачать
    </button>
  </div>
</div>

<style>
  .out-node {
    position: relative;
    background: #ffffff;
    border: 1.5px solid #a7f3d0;
    border-radius: 11px;
    padding: 13px;
    width: 232px;
    box-shadow: 0 1px 4px rgba(5,150,105,0.08), 0 4px 16px rgba(0,0,0,0.05);
    transition: border-color 0.2s, box-shadow 0.2s;
    animation: nodeEnter 0.4s cubic-bezier(0.34, 1.4, 0.64, 1) both;
  }
  @keyframes nodeEnter {
    from { opacity: 0; transform: scale(0.88) translateY(10px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
  .out-node:hover {
    border-color: #6ee7b7;
    box-shadow: 0 2px 10px rgba(5,150,105,0.14);
  }

  .out-header { display: flex; align-items: flex-start; gap: 9px; margin-bottom: 8px; }
  .out-file-icon { font-size: 20px; flex-shrink: 0; margin-top: 1px; }
  .out-header-text { flex: 1; min-width: 0; }
  .out-title { font-size: 13px; font-weight: 600; color: #064e3b; margin-bottom: 4px; line-height: 1.3; }

  .out-excerpt {
    font-size: 11px;
    color: #6b7280;
    line-height: 1.5;
    margin-bottom: 11px;
    background: #f0fdf4;
    border-radius: 6px;
    padding: 7px 9px;
    border: 1px solid #d1fae5;
  }

  .out-actions { display: flex; gap: 6px; }

  .btn-view, .btn-download {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 6px 8px;
    border-radius: 7px;
    font-size: 11px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.15s;
  }

  .btn-view {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #059669;
  }
  .btn-view:hover {
    background: #d1fae5;
    border-color: #6ee7b7;
  }

  .btn-download {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    color: #475569;
  }
  .btn-download:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
    color: #1e293b;
  }

  .badge-output {
    display: inline-flex;
    align-items: center;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    background: #ecfdf5;
    color: #059669;
    border: 1px solid #a7f3d0;
  }

</style>
