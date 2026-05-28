<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  export let data: {
    label: string;
    description: string;
    icon: string;
    outputs: string[];
  };
</script>

<div class="kn-node">
  <div class="kn-header">
    <span class="kn-icon">{data.icon}</span>
    <div>
      <div class="kn-title">{data.label}</div>
      <span class="badge badge-knowledge">Knowledge</span>
    </div>
  </div>
  <div class="kn-desc">{data.description}</div>
  <div class="kn-output">→ {data.outputs[0]}</div>

  <Handle type="source" position={Position.Right} id="output" />
</div>

<style>
  .kn-node {
    position: relative;
    background: #ffffff;
    border: 1.5px solid #99f6e4;
    border-radius: 10px;
    padding: 12px;
    width: 204px;
    box-shadow: 0 1px 3px rgba(13,148,136,0.08), 0 2px 8px rgba(0,0,0,0.04);
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .kn-node:hover {
    border-color: #2dd4bf;
    box-shadow: 0 2px 10px rgba(13,148,136,0.12);
  }

  .kn-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .kn-icon { font-size: 18px; }
  .kn-title { font-size: 12px; font-weight: 600; color: #134e4a; margin-bottom: 4px; }
  .kn-desc { font-size: 10px; color: #6b7280; margin-bottom: 8px; line-height: 1.4; }
  .kn-output {
    font-size: 10px;
    color: #0d9488;
    background: #f0fdfa;
    border-radius: 4px;
    padding: 3px 7px;
    display: inline-block;
  }

</style>
