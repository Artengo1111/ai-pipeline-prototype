<script lang="ts">
  import type { Node } from '@xyflow/svelte';

  export let node: Node | null;
  export let onClose: () => void;

  $: data = node?.data as any;
  $: nodeType = node?.type;
  $: status = (data?.status ?? 'idle') as 'idle' | 'ready' | 'done';

  const statusLabel: Record<string, string> = {
    idle: 'Не запущен',
    ready: 'Готов к запуску',
    done: 'Выполнен',
  };
  const statusColor: Record<string, string> = {
    idle: '#9ca3af',
    ready: '#f59e0b',
    done: '#22c55e',
  };
</script>

{#if node}
  <div class="inspector">
    <div class="insp-header">
      <div class="insp-title">
        <span class="insp-icon">{data?.icon ?? '📦'}</span>
        <span>{data?.label}</span>
      </div>
      <button class="close-btn" on:click={onClose}>✕</button>
    </div>

    <div class="insp-body">
      <div class="insp-badge-row">
        <span class="badge {nodeType === 'functional' ? 'badge-func' : nodeType === 'input' ? 'badge-input' : 'badge-knowledge'}">
          {nodeType === 'functional' ? 'AI Function' : nodeType === 'input' ? 'Input' : 'Knowledge'}
        </span>
      </div>

      <div class="insp-section">
        <div class="insp-label">Описание</div>
        <div class="insp-text">{data?.description}</div>
      </div>

      {#if data?.inputs?.length}
        <div class="insp-section">
          <div class="insp-label">Входы</div>
          {#each data.inputs as inp}
            <div class="insp-tag in-tag">← {inp}</div>
          {/each}
        </div>
      {/if}

      {#if data?.outputs?.length}
        <div class="insp-section">
          <div class="insp-label">Выходы</div>
          {#each data.outputs as out}
            <div class="insp-tag out-tag">→ {out}</div>
          {/each}
        </div>
      {/if}

      <div class="insp-section">
        <div class="insp-label">Статус</div>
        <div class="status-pill" style="color: {statusColor[status]}; border-color: {statusColor[status]}20; background: {statusColor[status]}0d;">
          <span class="status-dot-sm" style="background: {statusColor[status]}"></span>
          {statusLabel[status]}
        </div>
      </div>

      {#if nodeType === 'functional'}
        <div class="sim-hint">
          {#if status === 'done'}
            <div class="sim-done">✓ Выполнен — результат добавлен на холст</div>
          {:else if data?.isProcessing}
            <div class="sim-processing">⟳ Обработка ИИ-моделью...</div>
          {:else if data?.canPlay}
            <div class="sim-ready">Нажмите ▶ на блоке для запуска</div>
          {:else}
            <div class="sim-blocked">Подключите хотя бы один входной блок</div>
          {/if}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .inspector {
    width: 272px;
    min-width: 272px;
    background: #ffffff;
    border-left: 1px solid #e4e8ef;
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
  }

  .insp-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    border-bottom: 1px solid #f0f2f5;
  }
  .insp-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
    color: #111827;
  }
  .insp-icon { font-size: 17px; }
  .close-btn {
    background: none;
    border: none;
    color: #c4c9d4;
    cursor: pointer;
    font-size: 13px;
    padding: 4px 6px;
    border-radius: 5px;
    transition: color 0.15s, background 0.15s;
    font-family: inherit;
  }
  .close-btn:hover { color: #4b5563; background: #f0f2f5; }

  .insp-body {
    padding: 16px;
    overflow-y: auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .insp-badge-row { display: flex; }

  .insp-section {}
  .insp-label {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #c4c9d4;
    margin-bottom: 6px;
  }
  .insp-text { font-size: 12px; color: #4b5563; line-height: 1.6; }

  .insp-tag {
    display: inline-block;
    font-size: 11px;
    padding: 3px 8px;
    border-radius: 5px;
    margin: 2px 4px 2px 0;
  }
  .in-tag  { background: #f1f5f9; color: #475569; }
  .out-tag { background: #ede9fe; color: #4f46e5; }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid;
  }
  .status-dot-sm {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .sim-hint {
    margin-top: auto;
    padding: 9px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    text-align: center;
  }
  .sim-done     { color: #16a34a; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 12px; border-radius: 7px; }
  .sim-processing { color: #4f46e5; background: #eef2ff; border: 1px solid #c7d2fe; padding: 8px 12px; border-radius: 7px; }
  .sim-ready    { color: #6b7280; background: #f8f9fb; border: 1px solid #e4e8ef; padding: 8px 12px; border-radius: 7px; }
  .sim-blocked  { color: #9ca3af; background: #f8f9fb; border: 1px solid #f0f2f5; padding: 8px 12px; border-radius: 7px; }
</style>
