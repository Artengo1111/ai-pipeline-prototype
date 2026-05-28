<script lang="ts">
  export let onOpen: (projectId: string) => void;

  const projects = [
    {
      id: 'p1',
      name: 'Аудит комплекта РКМ — Агрегат 14С45',
      edited: '2 часа назад',
      nodes: 8,
      color: '#ede9fe',
      accent: '#4f46e5',
      icon: '🔍',
    },
    {
      id: 'p2',
      name: 'Формирование себестоимости Q1 2025',
      edited: '1 день назад',
      nodes: 5,
      color: '#f0fdf4',
      accent: '#059669',
      icon: '💰',
    },
    {
      id: 'p3',
      name: 'Проверка ЛНА — март 2025',
      edited: '3 дня назад',
      nodes: 4,
      color: '#fff7ed',
      accent: '#ea580c',
      icon: '🏛️',
    },
    {
      id: 'p4',
      name: 'Анализ госконтракта №ГК-2024-0881',
      edited: '1 неделю назад',
      nodes: 3,
      color: '#fdf4ff',
      accent: '#a21caf',
      icon: '⚖️',
    },
  ];
</script>

<div class="projects-root">
  <!-- Slim left nav -->
  <nav class="proj-nav">
    <div class="proj-user">
      <div class="proj-avatar">ВА</div>
      <div class="proj-user-info">
        <div class="proj-user-name">Васильев Артём</div>
        <div class="proj-user-role">Отдел труда и заработной платы</div>
      </div>
    </div>

    <div class="proj-nav-items">
      <button class="proj-nav-item active">
        <span class="nav-icon">
          <svg viewBox="0 0 16 16" fill="none"><rect x="1.5" y="1.5" width="5" height="5" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="9.5" y="1.5" width="5" height="5" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="1.5" y="9.5" width="5" height="5" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1.5" stroke="currentColor" stroke-width="1.5"/></svg>
        </span>
        Мои проекты
      </button>
      <button class="proj-nav-item">
        <span class="nav-icon">
          <svg viewBox="0 0 16 16" fill="none"><path d="M2 8a6 6 0 1 0 12 0A6 6 0 0 0 2 8z" stroke="currentColor" stroke-width="1.5"/><path d="M8 5v3l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </span>
        Недавние
      </button>
      <button class="proj-nav-item">
        <span class="nav-icon">
          <svg viewBox="0 0 16 16" fill="none"><path d="M8 2l1.8 3.6L14 6.3l-3 2.9.7 4.1L8 11.3l-3.7 2 .7-4.1-3-2.9 4.2-.7L8 2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </span>
        Избранное
      </button>
      <button class="proj-nav-item">
        <span class="nav-icon">
          <svg viewBox="0 0 16 16" fill="none"><path d="M13 4H3a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z" stroke="currentColor" stroke-width="1.5"/><path d="M10 4V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v1" stroke="currentColor" stroke-width="1.5"/></svg>
        </span>
        Архив
      </button>
    </div>
  </nav>

  <!-- Main content -->
  <div class="proj-main">
    <div class="proj-topbar">
      <h1 class="proj-workspace-title">Рабочее пространство Васильева Артёма</h1>
      <button class="proj-create-btn" on:click={() => onOpen('new')}>
        <svg viewBox="0 0 16 16" fill="none" style="width:14px;height:14px">
          <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        Создать пайплайн
      </button>
    </div>

    <div class="proj-section-label">Мои проекты</div>

    <div class="proj-grid">
      {#each projects as p}
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <div class="proj-card" on:click={() => onOpen(p.id)}>
          <div class="proj-card-thumb" style="background: {p.color}">
            <div class="proj-thumb-nodes">
              <span class="thumb-icon" style="color: {p.accent}">{p.icon}</span>
              <div class="thumb-flow">
                <div class="thumb-node" style="border-color: {p.accent}20; background: {p.accent}10"></div>
                <div class="thumb-arrow" style="background: {p.accent}40"></div>
                <div class="thumb-node" style="border-color: {p.accent}20; background: {p.accent}10"></div>
                <div class="thumb-arrow" style="background: {p.accent}40"></div>
                <div class="thumb-node" style="border-color: {p.accent}20; background: {p.accent}10"></div>
              </div>
            </div>
          </div>
          <div class="proj-card-info">
            <div class="proj-card-name">{p.name}</div>
            <div class="proj-card-meta">
              <span class="proj-card-edited">Изменён {p.edited}</span>
              <span class="proj-card-nodes">{p.nodes} блоков</span>
            </div>
          </div>
        </div>
      {/each}

      <!-- New project placeholder -->
      <button class="proj-card proj-card-new" on:click={() => onOpen('new')}>
        <div class="proj-card-thumb proj-thumb-new">
          <svg viewBox="0 0 40 40" fill="none" width="36" height="36">
            <path d="M20 10v20M10 20h20" stroke="#c4c9d4" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="proj-card-info">
          <div class="proj-card-name" style="color: #9ca3af">Новый пайплайн</div>
          <div class="proj-card-meta"><span class="proj-card-edited">Создать с нуля</span></div>
        </div>
      </button>
    </div>
  </div>
</div>

<style>
  .projects-root {
    display: flex;
    height: 100vh;
    width: 100%;
    background: #f8f9fb;
    font-family: 'Inter', -apple-system, sans-serif;
  }

  /* Left nav */
  .proj-nav {
    width: 228px;
    min-width: 228px;
    background: #ffffff;
    border-right: 1px solid #e4e8ef;
    display: flex;
    flex-direction: column;
    padding: 20px 12px;
    gap: 24px;
  }

  .proj-user {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 4px;
  }
  .proj-avatar {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: linear-gradient(135deg, #4f46e5, #818cf8);
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .proj-user-name { font-size: 13px; font-weight: 600; color: #111827; line-height: 1.2; }
  .proj-user-role { font-size: 10px; color: #9ca3af; margin-top: 2px; }

  .proj-nav-items { display: flex; flex-direction: column; gap: 2px; }
  .proj-nav-item {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 10px;
    border-radius: 8px;
    border: none;
    background: none;
    font-family: inherit;
    font-size: 13px;
    color: #6b7280;
    cursor: pointer;
    text-align: left;
    transition: background 0.12s, color 0.12s;
  }
  .proj-nav-item:hover { background: #f3f4f6; color: #111827; }
  .proj-nav-item.active { background: #ede9fe; color: #4f46e5; font-weight: 600; }
  .nav-icon { display: flex; align-items: center; }
  .nav-icon svg { width: 15px; height: 15px; }

  /* Main */
  .proj-main { flex: 1; overflow-y: auto; padding: 32px 40px; }

  .proj-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }
  .proj-workspace-title {
    font-size: 20px;
    font-weight: 700;
    color: #111827;
    margin: 0;
  }
  .proj-create-btn {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 18px;
    background: #4f46e5;
    border: none;
    border-radius: 9px;
    color: white;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(79,70,229,0.25);
    transition: background 0.15s, transform 0.1s;
  }
  .proj-create-btn:hover { background: #4338ca; transform: translateY(-1px); }

  .proj-section-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: #9ca3af;
    margin-bottom: 14px;
  }

  /* Grid */
  .proj-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
  }

  .proj-card {
    background: #ffffff;
    border: 1px solid #e4e8ef;
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    transition: box-shadow 0.15s, transform 0.15s, border-color 0.15s;
    text-align: left;
    font-family: inherit;
  }
  .proj-card:hover {
    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    transform: translateY(-2px);
    border-color: #c7d0de;
  }

  .proj-card-thumb {
    height: 148px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .proj-thumb-nodes {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .thumb-icon { font-size: 28px; }
  .thumb-flow {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .thumb-node {
    width: 28px;
    height: 18px;
    border: 1.5px solid;
    border-radius: 5px;
  }
  .thumb-arrow {
    width: 14px;
    height: 2px;
    border-radius: 1px;
  }

  .proj-card-info { padding: 12px 14px 14px; }
  .proj-card-name {
    font-size: 13px;
    font-weight: 600;
    color: #111827;
    line-height: 1.35;
    margin-bottom: 6px;
  }
  .proj-card-meta { display: flex; align-items: center; justify-content: space-between; }
  .proj-card-edited { font-size: 11px; color: #9ca3af; }
  .proj-card-nodes {
    font-size: 10px;
    color: #6b7280;
    background: #f3f4f6;
    padding: 2px 7px;
    border-radius: 4px;
  }

  /* New card */
  .proj-card-new {
    border: 1.5px dashed #d1d5db;
    background: #fafafa;
  }
  .proj-card-new:hover { border-color: #a5b4fc; background: #fafafe; }
  .proj-thumb-new {
    background: #f8f9fb;
    height: 148px;
  }
</style>
