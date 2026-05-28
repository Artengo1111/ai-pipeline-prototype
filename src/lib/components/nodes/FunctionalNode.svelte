<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  export let data: {
    label: string;
    description: string;
    icon: string;
    inputs: string[];
    outputs: string[];
    status: 'idle' | 'done';
    isProcessing: boolean;
    canPlay: boolean;
    onPlay: () => void;
    onRegenerate?: () => void;
    premium?: boolean;
    onPremium?: () => void;
  };

  $: btnTitle = data.status === 'done'
    ? 'Выполнен'
    : data.isProcessing
      ? 'Обработка...'
      : data.canPlay
        ? 'Запустить'
        : 'Подключите хотя бы один вход';
</script>

<div class="fn-node"
  class:done={data.status === 'done'}
  class:processing={data.isProcessing}
  class:premium={data.premium}
>
  <Handle type="target" position={Position.Left} id="input" />

  <div class="fn-header">
    <span class="fn-icon">{data.icon}</span>
    <div class="fn-header-text">
      <div class="fn-title">{data.label}</div>
      <span class="badge badge-func">AI Function</span>
    </div>

    <div class="btn-group">
      {#if data.status === 'done' && !data.isProcessing}
        <button
          class="regen-btn"
          title="Переформировать"
          on:click|stopPropagation={data.onRegenerate}
        >
          <svg viewBox="0 0 16 16" fill="none">
            <path d="M13.5 8A5.5 5.5 0 1 1 8 2.5h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M11 0.5l2.5 2-2.5 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      {/if}

      <button
        class="play-btn"
        class:ready={data.canPlay && !data.isProcessing && data.status !== 'done'}
        class:spinning={data.isProcessing}
        class:is-done={data.status === 'done'}
        disabled={!data.canPlay || data.isProcessing || data.status === 'done'}
        title={btnTitle}
        on:click|stopPropagation={data.onPlay}
      >
        {#if data.isProcessing}
          <svg class="spin-icon" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"
              stroke-dasharray="28" stroke-dashoffset="10" />
          </svg>
        {:else if data.status === 'done'}
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 8l3.5 3.5L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        {:else}
          <svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.5l8 4.5-8 4.5V3.5z"/></svg>
        {/if}
      </button>
    </div>
  </div>

  {#if data.isProcessing}
    <div class="proc-row">
      <div class="proc-bar"><div class="proc-fill"></div></div>
      <span class="proc-label">Обработка ИИ-моделью...</span>
    </div>
  {/if}

  <div class="fn-desc">{data.description}</div>

  <div class="fn-sections">
    <div class="fn-section">
      <div class="fn-section-title">Входы</div>
      {#each data.inputs as inp}
        <div class="fn-tag input-tag">{inp}</div>
      {/each}
    </div>
    <div class="fn-section">
      <div class="fn-section-title">Результат</div>
      {#each data.outputs as out}
        <div class="fn-tag output-tag">{out}</div>
      {/each}
    </div>
  </div>

  <Handle type="source" position={Position.Right} id="output" />

  {#if data.premium}
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="locked-overlay" on:click|stopPropagation={data.onPremium}>
      <div class="locked-content">
        <span class="locked-icon">🔒</span>
        <div class="locked-label">Платный модуль</div>
        <div class="locked-sub">Нажмите, чтобы узнать о подписке</div>
      </div>
    </div>
  {/if}
</div>

<style>
  .fn-node {
    position: relative;
    background: #ffffff;
    border: 1.5px solid #c7d2fe;
    border-radius: 12px;
    padding: 14px;
    width: 248px;
    box-shadow: 0 1px 4px rgba(79,70,229,0.06), 0 4px 16px rgba(0,0,0,0.06);
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .fn-node.done {
    border-color: #86efac;
    box-shadow: 0 1px 4px rgba(34,197,94,0.1), 0 4px 16px rgba(0,0,0,0.06);
  }
  .fn-node.processing {
    border-color: #818cf8;
    animation: borderPulse 1.6s ease-in-out infinite;
  }
  @keyframes borderPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.0), 0 4px 16px rgba(0,0,0,0.06); }
    50%       { box-shadow: 0 0 0 5px rgba(99,102,241,0.12), 0 4px 16px rgba(0,0,0,0.06); }
  }

  .fn-header { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 8px; }
  .fn-header-text { flex: 1; min-width: 0; }
  .fn-icon { font-size: 20px; line-height: 1; flex-shrink: 0; margin-top: 2px; }
  .fn-title { font-size: 13px; font-weight: 600; color: #111827; margin-bottom: 4px; line-height: 1.3; }
  .fn-desc { font-size: 11px; color: #6b7280; margin-bottom: 10px; line-height: 1.5; }

  /* Button group (regen + play) */
  .btn-group {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
    margin-top: 1px;
  }

  /* Re-generate button */
  .regen-btn {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1.5px solid #e0e7ff;
    background: #f5f3ff;
    color: #6366f1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: all 0.15s;
  }
  .regen-btn svg { width: 12px; height: 12px; }
  .regen-btn:hover {
    background: #4f46e5;
    border-color: #4f46e5;
    color: #fff;
    transform: rotate(-30deg) scale(1.08);
    box-shadow: 0 2px 8px rgba(79,70,229,0.3);
  }

  /* Play button */
  .play-btn {
    flex-shrink: 0;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: default;
    background: #f1f5f9;
    color: #c4c9d4;
    transition: background 0.15s, color 0.15s, box-shadow 0.15s;
    margin-top: 1px;
    padding: 0;
  }
  .play-btn svg { width: 12px; height: 12px; }
  .play-btn.ready {
    background: #4f46e5;
    color: #ffffff;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(79,70,229,0.3);
  }
  .play-btn.ready:hover {
    background: #4338ca;
    box-shadow: 0 3px 12px rgba(79,70,229,0.4);
    transform: scale(1.08);
  }
  .play-btn.spinning {
    background: #e0e7ff;
    color: #4f46e5;
    cursor: default;
  }
  .play-btn.spinning .spin-icon {
    animation: rotateSpin 0.9s linear infinite;
  }
  @keyframes rotateSpin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  .play-btn.is-done {
    background: #dcfce7;
    color: #16a34a;
  }

  /* Processing bar */
  .proc-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  .proc-bar {
    flex: 1;
    height: 3px;
    background: #e0e7ff;
    border-radius: 2px;
    overflow: hidden;
  }
  .proc-fill {
    height: 100%;
    background: #6366f1;
    border-radius: 2px;
    animation: progressSlide 5s linear forwards;
  }
  @keyframes progressSlide {
    from { width: 0%; }
    to   { width: 100%; }
  }
  .proc-label {
    font-size: 10px;
    color: #6366f1;
    font-weight: 500;
    white-space: nowrap;
  }

  /* Premium / locked state */
  .fn-node.premium {
    border-color: #e9d5ff;
    background: #fdf4ff;
  }

  .locked-overlay {
    position: absolute;
    inset: 0;
    border-radius: 12px;
    background: rgba(245, 240, 255, 0.82);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 10;
    transition: background 0.15s;
  }
  .locked-overlay:hover { background: rgba(237, 228, 255, 0.9); }

  .locked-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    text-align: center;
    padding: 8px;
  }
  .locked-icon { font-size: 26px; }
  .locked-label { font-size: 12px; font-weight: 700; color: #6d28d9; margin-top: 4px; }
  .locked-sub { font-size: 10px; color: #7c3aed; opacity: 0.75; margin-top: 2px; }

  .fn-sections { display: flex; flex-direction: column; gap: 5px; }
  .fn-section {
    background: #f8f9fb;
    border: 1px solid #f0f0f5;
    border-radius: 7px;
    padding: 6px 8px;
  }
  .fn-section-title {
    font-size: 10px;
    font-weight: 600;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 4px;
  }
  .fn-tag {
    display: inline-block;
    font-size: 10px;
    padding: 2px 6px;
    border-radius: 4px;
    margin: 2px 2px 0 0;
  }
  .input-tag  { background: #f1f5f9; color: #475569; }
  .output-tag { background: #ede9fe; color: #4f46e5; }
</style>
