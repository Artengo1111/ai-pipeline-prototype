<script lang="ts">
  import { functionalNodes, inputNodes, knowledgeNodes, type NodeDefinition } from '../data/nodes';

  export let onAdd: (def: NodeDefinition) => void;
  export let onOpenProjects: () => void;
  export let onCollapse: () => void;

  let search = '';
  let activeTab: 'functional' | 'input' | 'knowledge' = 'functional';

  $: sourceList = activeTab === 'functional' ? functionalNodes
    : activeTab === 'input' ? inputNodes
    : knowledgeNodes;

  $: filtered = sourceList.filter(n =>
    n.label.toLowerCase().includes(search.toLowerCase()) ||
    n.description.toLowerCase().includes(search.toLowerCase())
  );

  $: subcategories = [...new Set(filtered.map(n => n.subcategory).filter((s): s is string => Boolean(s)))];
</script>

<div class="sidebar">
  <div class="sidebar-header">
    <div class="header-row">
      <button class="user-row" on:click={onOpenProjects}>
        <div class="avatar">ВА</div>
        <div class="user-info">
          <div class="user-name">Васильев Артём</div>
          <div class="user-role">Отдел труда и заработной платы</div>
        </div>
        </button>

      <button class="collapse-btn" on:click={onCollapse} title="Свернуть панель">
        <svg viewBox="0 0 16 16" fill="none">
          <path d="M10 4L6 8l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
  </div>

  <div class="search-wrap">
    <span class="search-icon">🔎</span>
    <input class="search" type="text" placeholder="Поиск блоков..." bind:value={search} />
  </div>

  <div class="tabs">
    <button class="tab" class:active={activeTab === 'functional'} on:click={() => activeTab = 'functional'}>
      Функции
    </button>
    <button class="tab" class:active={activeTab === 'input'} on:click={() => activeTab = 'input'}>
      Данные
    </button>
    <button class="tab" class:active={activeTab === 'knowledge'} on:click={() => activeTab = 'knowledge'}>
      База знаний
    </button>
  </div>

  <div class="node-list">
    {#if subcategories.length > 0}
      {#each subcategories as sub}
        <div class="subcategory">{sub}</div>
        {#each filtered.filter(n => n.subcategory === sub) as def (def.id)}
          <button class="node-card" class:node-card-premium={def.premium} on:click={() => onAdd(def)}>
            <span class="card-icon">{def.icon}</span>
            <div class="card-content">
              <div class="card-title">{def.label}</div>
              <div class="card-desc">{def.description}</div>
              {#if def.premium}
                <span class="badge badge-premium">🔒 Платный модуль</span>
              {:else}
                <span class="badge {def.type === 'functional' ? 'badge-func' : def.type === 'input' ? 'badge-input' : 'badge-knowledge'}">
                  {def.type === 'functional' ? 'Function' : def.type === 'input' ? 'Input' : 'Knowledge'}
                </span>
              {/if}
            </div>
          </button>
        {/each}
      {/each}
    {:else}
      {#each filtered as def (def.id)}
        <button class="node-card" class:node-card-premium={def.premium} on:click={() => onAdd(def)}>
          <span class="card-icon">{def.icon}</span>
          <div class="card-content">
            <div class="card-title">{def.label}</div>
            <div class="card-desc">{def.description}</div>
            {#if def.premium}
              <span class="badge badge-premium">🔒 Платный модуль</span>
            {:else}
              <span class="badge {def.type === 'functional' ? 'badge-func' : def.type === 'input' ? 'badge-input' : 'badge-knowledge'}">
                {def.type === 'functional' ? 'Function' : def.type === 'input' ? 'Input' : 'Knowledge'}
              </span>
            {/if}
          </div>
        </button>
      {/each}
    {/if}
    {#if filtered.length === 0}
      <div class="empty">Блоки не найдены</div>
    {/if}
  </div>
</div>

<style>
  .sidebar {
    width: 300px;
    min-width: 300px;
    background: #ffffff;
    border-right: 1px solid #e4e8ef;
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
  }

  .sidebar-header {
    padding: 12px 12px 12px;
    border-bottom: 1px solid #f0f2f5;
  }

  .header-row {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .collapse-btn {
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: 1px solid transparent;
    border-radius: 7px;
    color: #c4c9d4;
    cursor: pointer;
    padding: 0;
    transition: color 0.15s, background 0.15s, border-color 0.15s;
  }
  .collapse-btn svg { width: 14px; height: 14px; }
  .collapse-btn:hover { color: #6b7280; background: #f3f4f6; border-color: #e4e8ef; }

  .user-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 0;
    background: none;
    border: none;
    border-radius: 8px;
    padding: 5px 6px;
    cursor: pointer;
    font-family: inherit;
    text-align: left;
    transition: background 0.15s;
  }
  .user-row:hover { background: #f3f4f6; }
  .user-chevron { width: 14px; height: 14px; color: #c4c9d4; margin-left: auto; flex-shrink: 0; }
  .avatar {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #4f46e5, #818cf8);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    letter-spacing: 0.02em;
  }
  .user-name { font-size: 13px; font-weight: 600; color: #111827; line-height: 1.2; }
  .user-role { font-size: 11px; color: #9ca3af; margin-top: 2px; line-height: 1.3; }

  .brand { display: flex; align-items: flex-start; gap: 10px; }
  .brand-icon { font-size: 22px; line-height: 1; margin-top: 1px; }
  .brand-name { font-size: 13px; font-weight: 700; color: #111827; line-height: 1.2; }
  .brand-sub { font-size: 11px; color: #9ca3af; margin-top: 3px; line-height: 1.4; }

  .search-wrap {
    position: relative;
    padding: 12px 16px 8px;
    display: flex;
    align-items: center;
  }
  .search-icon {
    position: absolute;
    left: 28px;
    font-size: 12px;
    pointer-events: none;
    opacity: 0.5;
  }
  .search {
    width: 100%;
    background: #f8f9fb;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
    padding: 7px 12px 7px 30px;
    color: #111827;
    font-size: 12px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .search:focus { border-color: #a5b4fc; box-shadow: 0 0 0 3px rgba(165,180,252,0.15); }
  .search::placeholder { color: #c4c9d4; }

  .tabs {
    display: flex;
    padding: 6px 16px 10px;
    gap: 4px;
  }
  .tab {
    flex: 1;
    padding: 5px 4px;
    font-size: 11px;
    font-weight: 500;
    background: transparent;
    border: 1px solid #e4e8ef;
    border-radius: 6px;
    color: #9ca3af;
    cursor: pointer;
    font-family: inherit;
    transition: all 0.15s;
  }
  .tab:hover { color: #4b5563; border-color: #c7d0de; background: #f8f9fb; }
  .tab.active { background: #ede9fe; border-color: #c4b5fd; color: #4f46e5; font-weight: 600; }

  .node-list {
    flex: 1;
    overflow-y: auto;
    padding: 0 10px 20px;
  }

  .subcategory {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: #c4c9d4;
    padding: 12px 6px 5px;
  }

  .node-card {
    width: 100%;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px;
    background: #ffffff;
    border: 1px solid #f0f2f5;
    border-radius: 9px;
    cursor: pointer;
    text-align: left;
    margin-bottom: 5px;
    transition: all 0.15s;
    font-family: inherit;
  }
  .node-card:hover {
    background: #f8f9fb;
    border-color: #e4e8ef;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
    transform: translateY(-1px);
  }

  .card-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
  .card-content { flex: 1; min-width: 0; }
  .card-title { font-size: 12px; font-weight: 600; color: #1e293b; margin-bottom: 2px; line-height: 1.3; }
  .card-desc { font-size: 10px; color: #94a3b8; line-height: 1.4; margin-bottom: 5px; }

  .empty { text-align: center; color: #c4c9d4; font-size: 12px; padding: 24px; }

  .node-card-premium {
    background: #fdf4ff;
    border-color: #e9d5ff;
    opacity: 0.85;
  }
  .node-card-premium:hover {
    background: #faf0ff;
    border-color: #d8b4fe;
    box-shadow: 0 2px 8px rgba(139,92,246,0.12);
  }
</style>
