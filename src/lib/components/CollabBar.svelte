<script lang="ts">
  type User = {
    id: string;
    initials: string;
    name: string;
    role: string;
    roleShort: string;
    roleDesc: string;
    color: string;
    active: boolean;
    isMe?: boolean;
    lastSeen?: string;
  };

  const roleDesc: Record<string, string> = {
    'Отдел труда и заработной платы':   'Обоснование трудозатрат и тарифных ставок',
    'Финансисты и экономисты':          'Формирование пакета обосновывающих документов с учётом требований законодательства',
    'Конструкторы и технологи':         'Нормирование прямых материальных и трудовых затрат на выпуск продукции',
    'Бухгалтерия':                      'Учётная политика, бухгалтерский и налоговый учёт, подготовка ОСВ и форм для разработчиков',
    'Юристы':                           'Формирование правовой позиции и ссылок на нормативную базу',
  };

  const seed: Omit<User, 'roleDesc'>[] = [
    { id: 'u1', initials: 'ВА', name: 'Васильев Артём',   role: 'Отдел труда и заработной платы', roleShort: 'ОТиЗ',        color: '#7c3aed', active: true,  isMe: true },
    { id: 'u2', initials: 'КМ', name: 'Ковалёва Марина',  role: 'Финансисты и экономисты',        roleShort: 'Экономист',   color: '#4f46e5', active: true  },
    { id: 'u3', initials: 'ПД', name: 'Петров Дмитрий',   role: 'Конструкторы и технологи',       roleShort: 'Конструктор', color: '#0d9488', active: true  },
    { id: 'u4', initials: 'СЕ', name: 'Смирнова Елена',   role: 'Бухгалтерия',                    roleShort: 'Бухгалтер',   color: '#d97706', active: false, lastSeen: '15 мин назад' },
    { id: 'u5', initials: 'ЗИ', name: 'Захаров Игорь',    role: 'Юристы',                         roleShort: 'Юрист',       color: '#e11d48', active: false, lastSeen: '1 ч назад' },
    { id: 'u6', initials: 'НО', name: 'Новикова Ольга',   role: 'Финансисты и экономисты',        roleShort: 'Экономист',   color: '#4f46e5', active: false, lastSeen: '2 ч назад' },
    { id: 'u7', initials: 'ФА', name: 'Фёдоров Алексей',  role: 'Конструкторы и технологи',       roleShort: 'Технолог',    color: '#0d9488', active: false, lastSeen: 'вчера' },
    { id: 'u8', initials: 'БТ', name: 'Белова Татьяна',   role: 'Бухгалтерия',                    roleShort: 'Бухгалтер',   color: '#d97706', active: false, lastSeen: 'вчера' },
  ];

  let allUsers: User[] = seed.map(u => ({ ...u, roleDesc: roleDesc[u.role] ?? '' }));
  let onBoard = new Set(allUsers.filter(u => u.active).map(u => u.id));

  $: activeUsers = allUsers.filter(u => onBoard.has(u.id));
  $: visibleAvatars = activeUsers.slice(0, 4);
  $: extraCount = Math.max(0, activeUsers.length - 4);

  let profileUser: User | null = null;
  let showInvite = false;
  let inviteSearch = '';

  $: filteredAll = allUsers.filter(u =>
    inviteSearch === '' ||
    u.name.toLowerCase().includes(inviteSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(inviteSearch.toLowerCase())
  );
  $: inviteList   = filteredAll.filter(u => !onBoard.has(u.id));
  $: inProjectList = filteredAll.filter(u => onBoard.has(u.id));

  function toggleProfile(u: User) {
    profileUser = profileUser?.id === u.id ? null : u;
  }

  function invite(u: User) {
    onBoard = new Set([...onBoard, u.id]);
  }

  function remove(u: User) {
    if (u.isMe) return;
    onBoard = new Set([...onBoard].filter(id => id !== u.id));
    if (profileUser?.id === u.id) profileUser = null;
  }

  function handleWindowClick(e: MouseEvent) {
    const bar = document.getElementById('collab-bar-root');
    if (bar && !bar.contains(e.target as Node)) profileUser = null;
  }
</script>

<svelte:window on:click={handleWindowClick} />

<div class="collab-bar" id="collab-bar-root">
  <!-- Avatar stack -->
  <div class="avatars">
    {#each visibleAvatars as u (u.id)}
      <button
        class="av"
        class:me={u.isMe}
        class:selected={profileUser?.id === u.id}
        style="background: {u.color}; --ring: {u.color};"
        title={u.name}
        on:click|stopPropagation={() => toggleProfile(u)}
      >
        {u.initials}
        <span class="online-dot"></span>
      </button>
    {/each}
    {#if extraCount > 0}
      <div class="av av-extra">+{extraCount}</div>
    {/if}
  </div>

  <!-- Divider -->
  <div class="bar-divider"></div>

  <!-- Invite button -->
  <button class="invite-btn" title="Пригласить участника" on:click|stopPropagation={() => { showInvite = true; profileUser = null; }}>
    <svg viewBox="0 0 16 16" fill="none">
      <circle cx="6.5" cy="5" r="2.5" stroke="currentColor" stroke-width="1.5"/>
      <path d="M1.5 13c0-2.21 2.239-4 5-4s5 1.79 5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M12.5 7v4M10.5 9h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  </button>

  <!-- Profile card popover -->
  {#if profileUser}
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="profile-card" on:click|stopPropagation>
      <div class="pc-header">
        <div class="pc-avatar" style="background: {profileUser.color}">
          {profileUser.initials}
          <span class="pc-online-dot"></span>
        </div>
        <div class="pc-info">
          <div class="pc-name">{profileUser.name}{profileUser.isMe ? ' (вы)' : ''}</div>
          <div class="pc-role-tag" style="color: {profileUser.color}; background: {profileUser.color}18; border-color: {profileUser.color}30">
            {profileUser.roleShort}
          </div>
        </div>
        <button class="pc-close" on:click={() => profileUser = null}>✕</button>
      </div>

      <div class="pc-dept">{profileUser.role}</div>
      <div class="pc-desc">{profileUser.roleDesc}</div>

      <div class="pc-status">
        <span class="pc-dot-online"></span>
        {onBoard.has(profileUser.id) ? 'Онлайн сейчас' : `Последний раз: ${profileUser.lastSeen}`}
      </div>

      {#if !profileUser.isMe && onBoard.has(profileUser.id)}
        <button class="pc-remove" on:click={() => { const u = profileUser; profileUser = null; if(u) remove(u); }}>
          Убрать из проекта
        </button>
      {/if}
    </div>
  {/if}
</div>

<!-- Invite modal -->
{#if showInvite}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div class="inv-overlay" on:click={() => { showInvite = false; inviteSearch = ''; }}>
    <div class="inv-modal" on:click|stopPropagation>
      <div class="inv-header">
        <div class="inv-title">
          <svg viewBox="0 0 16 16" fill="none" class="inv-title-icon">
            <circle cx="6.5" cy="5" r="2.5" stroke="currentColor" stroke-width="1.5"/>
            <path d="M1.5 13c0-2.21 2.239-4 5-4s5 1.79 5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M12.5 7v4M10.5 9h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          Участники проекта
        </div>
        <button class="inv-close" on:click={() => { showInvite = false; inviteSearch = ''; }}>✕</button>
      </div>

      <div class="inv-search-wrap">
        <svg class="inv-search-icon" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.4"/>
          <path d="M10.5 10.5L13 13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
        <input class="inv-search" placeholder="Поиск по имени или должности..." bind:value={inviteSearch} />
      </div>

      <!-- Currently in project -->
      {#if inProjectList.length > 0}
        <div class="inv-section-label">В проекте · {inProjectList.length}</div>
        <div class="inv-list">
          {#each inProjectList as u (u.id)}
            <div class="inv-row">
              <div class="inv-av" style="background: {u.color}">{u.initials}</div>
              <div class="inv-row-info">
                <div class="inv-row-name">{u.name}{u.isMe ? ' (вы)' : ''}</div>
                <div class="inv-row-role">{u.role}</div>
              </div>
              <div class="inv-status-badge">
                <span class="inv-online-dot"></span>
                Онлайн
              </div>
            </div>
          {/each}
        </div>
      {/if}

      <!-- Not yet invited -->
      {#if inviteList.length > 0}
        <div class="inv-section-label">Пригласить</div>
        <div class="inv-list">
          {#each inviteList as u (u.id)}
            <div class="inv-row">
              <div class="inv-av inv-av-off" style="background: {u.color}">{u.initials}</div>
              <div class="inv-row-info">
                <div class="inv-row-name">{u.name}</div>
                <div class="inv-row-role">{u.role}</div>
              </div>
              <button class="inv-add-btn" on:click={() => invite(u)}>
                Пригласить
              </button>
            </div>
          {/each}
        </div>
      {:else if inviteSearch && inviteList.length === 0 && inProjectList.length === 0}
        <div class="inv-empty">Сотрудники не найдены</div>
      {:else if inviteList.length === 0 && inviteSearch === ''}
        <div class="inv-empty">Все сотрудники уже в проекте</div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .collab-bar {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 6px;
    background: #ffffff;
    border: 1px solid #e4e8ef;
    border-radius: 10px;
    padding: 5px 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.07);
  }

  /* Avatar stack */
  .avatars {
    display: flex;
    align-items: center;
  }

  .av {
    position: relative;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.02em;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #ffffff;
    margin-left: -6px;
    cursor: pointer;
    transition: transform 0.15s, box-shadow 0.15s;
    flex-shrink: 0;
    font-family: inherit;
  }
  .av:first-child { margin-left: 0; }
  .av:hover { transform: translateY(-2px); box-shadow: 0 3px 10px rgba(0,0,0,0.2); z-index: 2; }
  .av.selected { box-shadow: 0 0 0 2.5px var(--ring, #4f46e5), 0 3px 10px rgba(0,0,0,0.15); z-index: 3; transform: translateY(-2px); }
  .av.me { box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px #7c3aed; }

  .av-extra {
    background: #f1f5f9;
    color: #6b7280;
    font-size: 9px;
    font-weight: 600;
    cursor: default;
    border: 2px solid #fff;
  }
  .av-extra:hover { transform: none; box-shadow: none; }

  .online-dot {
    position: absolute;
    bottom: 0px;
    right: 0px;
    width: 8px;
    height: 8px;
    background: #22c55e;
    border-radius: 50%;
    border: 1.5px solid #fff;
    animation: pulse 2.5s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
    50%       { box-shadow: 0 0 0 3px rgba(34,197,94,0.2); }
  }

  .bar-divider { width: 1px; height: 18px; background: #e4e8ef; margin: 0 2px; }

  .invite-btn {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    border: 1px solid #e4e8ef;
    background: #f8f9fb;
    color: #6b7280;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: all 0.15s;
  }
  .invite-btn svg { width: 14px; height: 14px; }
  .invite-btn:hover { background: #ede9fe; border-color: #c4b5fd; color: #4f46e5; }

  /* Profile card */
  .profile-card {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    width: 256px;
    background: #ffffff;
    border: 1px solid #e4e8ef;
    border-radius: 12px;
    box-shadow: 0 8px 28px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06);
    padding: 14px;
    z-index: 50;
    animation: cardIn 0.15s ease;
  }
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .pc-header {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 10px;
  }
  .pc-avatar {
    position: relative;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .pc-online-dot {
    position: absolute;
    bottom: 1px;
    right: 1px;
    width: 9px;
    height: 9px;
    background: #22c55e;
    border-radius: 50%;
    border: 1.5px solid #fff;
  }
  .pc-info { flex: 1; min-width: 0; }
  .pc-name { font-size: 13px; font-weight: 700; color: #111827; line-height: 1.3; margin-bottom: 5px; }
  .pc-role-tag {
    display: inline-flex;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.04em;
    border: 1px solid;
  }

  .pc-close {
    background: none;
    border: none;
    color: #c4c9d4;
    cursor: pointer;
    font-size: 12px;
    padding: 3px 5px;
    border-radius: 4px;
    line-height: 1;
    flex-shrink: 0;
    font-family: inherit;
    transition: color 0.15s, background 0.15s;
  }
  .pc-close:hover { color: #4b5563; background: #f0f2f5; }

  .pc-dept {
    font-size: 11px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 4px;
  }
  .pc-desc {
    font-size: 11px;
    color: #9ca3af;
    line-height: 1.55;
    margin-bottom: 10px;
  }

  .pc-status {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: #16a34a;
    font-weight: 500;
    margin-bottom: 2px;
  }
  .pc-dot-online {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #22c55e;
    flex-shrink: 0;
  }

  .pc-remove {
    margin-top: 10px;
    width: 100%;
    padding: 7px;
    background: none;
    border: 1px solid #fee2e2;
    border-radius: 7px;
    color: #ef4444;
    font-size: 11px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: background 0.15s;
  }
  .pc-remove:hover { background: #fef2f2; }

  /* Invite modal */
  .inv-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.4);
    backdrop-filter: blur(3px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  .inv-modal {
    background: #ffffff;
    border-radius: 14px;
    width: 100%;
    max-width: 480px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 64px rgba(0,0,0,0.16);
    overflow: hidden;
    animation: cardIn 0.18s ease;
  }

  .inv-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px 14px;
    border-bottom: 1px solid #f0f2f5;
    flex-shrink: 0;
  }
  .inv-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 700;
    color: #111827;
  }
  .inv-title-icon { width: 16px; height: 16px; color: #6b7280; }
  .inv-close {
    background: none;
    border: none;
    color: #9ca3af;
    cursor: pointer;
    font-size: 14px;
    padding: 5px 7px;
    border-radius: 5px;
    font-family: inherit;
    line-height: 1;
    transition: color 0.15s, background 0.15s;
  }
  .inv-close:hover { color: #374151; background: #f3f4f6; }

  .inv-search-wrap {
    position: relative;
    padding: 12px 16px 8px;
    flex-shrink: 0;
  }
  .inv-search-icon {
    position: absolute;
    left: 28px;
    top: 50%;
    transform: translateY(-50%);
    width: 14px;
    height: 14px;
    color: #c4c9d4;
    pointer-events: none;
  }
  .inv-search {
    width: 100%;
    background: #f8f9fb;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
    padding: 8px 12px 8px 34px;
    font-size: 12px;
    color: #111827;
    font-family: inherit;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .inv-search:focus { border-color: #a5b4fc; box-shadow: 0 0 0 3px rgba(165,180,252,0.15); }
  .inv-search::placeholder { color: #c4c9d4; }

  .inv-section-label {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: #c4c9d4;
    padding: 8px 16px 4px;
    flex-shrink: 0;
  }

  .inv-list {
    overflow-y: auto;
    padding: 0 10px 8px;
    flex-shrink: 0;
    max-height: 260px;
  }

  .inv-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 8px;
    border-radius: 8px;
    transition: background 0.12s;
  }
  .inv-row:hover { background: #f8f9fb; }

  .inv-av {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .inv-av-off { opacity: 0.55; }

  .inv-row-info { flex: 1; min-width: 0; }
  .inv-row-name { font-size: 12px; font-weight: 600; color: #111827; margin-bottom: 2px; }
  .inv-row-role { font-size: 10px; color: #9ca3af; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .inv-status-badge {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    font-weight: 600;
    color: #16a34a;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    padding: 3px 8px;
    border-radius: 5px;
    flex-shrink: 0;
  }
  .inv-online-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #22c55e;
    flex-shrink: 0;
    animation: pulse 2.5s ease-in-out infinite;
  }

  .inv-add-btn {
    padding: 5px 12px;
    background: #ede9fe;
    border: 1px solid #ddd6fe;
    border-radius: 6px;
    color: #4f46e5;
    font-size: 11px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.15s;
  }
  .inv-add-btn:hover { background: #4f46e5; color: #fff; border-color: #4f46e5; }

  .inv-empty {
    text-align: center;
    color: #c4c9d4;
    font-size: 12px;
    padding: 24px;
  }
</style>
