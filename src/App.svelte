<script lang="ts">
  import { writable, get } from 'svelte/store';
  import {
    SvelteFlow,
    Controls,
    Background,
    BackgroundVariant,
    type Node,
    type Edge,
    type NodeTypes,
  } from '@xyflow/svelte';
  import '@xyflow/svelte/dist/style.css';

  import Sidebar from './lib/components/Sidebar.svelte';
  import Inspector from './lib/components/Inspector.svelte';
  import ProjectsView from './lib/components/ProjectsView.svelte';
  import CollabBar from './lib/components/CollabBar.svelte';
  import FunctionalNode from './lib/components/nodes/FunctionalNode.svelte';
  import InputNode from './lib/components/nodes/InputNode.svelte';
  import KnowledgeNode from './lib/components/nodes/KnowledgeNode.svelte';
  import OutputNode from './lib/components/nodes/OutputNode.svelte';
  import { allNodeDefs, fnLinkedInputs, type NodeDefinition } from './lib/data/nodes';
  import { getOutputsForNode, type OutputDoc } from './lib/data/outputContent';

  const nodeTypes: NodeTypes = {
    functional: FunctionalNode,
    input: InputNode,
    knowledge: KnowledgeNode,
    output: OutputNode,
  };

  let nodeIdCounter = 0;
  const getId = () => `node_${++nodeIdCounter}`;

  const nodes = writable<Node[]>([]);
  const edges = writable<Edge[]>([]);
  // Tracks which input nodes have a file uploaded (id → true/false)
  const fileStates = writable<Map<string, boolean>>(new Map());

  let selectedNode: Node | null = null;
  let view: 'canvas' | 'projects' = 'canvas';
  let premiumNode: NodeDefinition | null = null;
  let sidebarOpen = true;
  let regenTarget: { id: string; label: string; icon: string } | null = null;
  let regenPrompt = '';

  function openProjects() { view = 'projects'; selectedNode = null; }
  function openCanvas(projectId?: string) { view = 'canvas'; if (projectId === 'new') clearCanvas(); }

  // Viewer modal state
  let viewerDoc: OutputDoc | null = null;

  function openViewer(doc: OutputDoc) {
    viewerDoc = doc;
  }

  function closeViewer() {
    viewerDoc = null;
  }

  function downloadDoc(doc: OutputDoc) {
    const blob = new Blob([doc.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function makeNodeFromDef(def: NodeDefinition, x: number, y: number): Node {
    const id = getId();
    const isFn = def.type === 'functional';
    return {
      id,
      type: isFn ? 'functional' : def.type === 'input' ? 'input' : 'knowledge',
      position: { x, y },
      data: {
        label: def.label,
        description: def.description,
        icon: def.icon,
        inputs: def.inputs ?? [],
        outputs: def.outputs ?? [],
        status: 'idle',
        defId: def.id,
        ...(isFn ? {
          canPlay: false,
          isProcessing: false,
          onPlay: () => playNode(id),
          onRegenerate: () => { regenTarget = { id, label: def.label, icon: def.icon }; regenPrompt = ''; },
          premium: def.premium ?? false,
          onPremium: def.premium ? () => { premiumNode = def; } : undefined,
        } : {}),
        ...(def.type === 'input' ? {
          onUpload:    () => fileStates.update(m => { const nm = new Map(m); nm.set(id, true);  return nm; }),
          onClearFile: () => fileStates.update(m => { const nm = new Map(m); nm.set(id, false); return nm; }),
        } : {}),
      },
    };
  }

  function makeOutputNode(doc: OutputDoc, x: number, y: number): Node {
    const id = getId();
    return {
      id,
      type: 'output',
      position: { x, y },
      data: {
        title: doc.title,
        excerpt: doc.excerpt,
        onView: () => openViewer(doc),
        onDownload: () => downloadDoc(doc),
      },
    };
  }

  function addNode(def: NodeDefinition) {
    if (def.premium) { premiumNode = def; return; }

    const defIndex = Object.fromEntries(allNodeDefs.map(d => [d.id, d]));
    const linkedIds = def.type === 'functional' ? (fnLinkedInputs[def.id] ?? []) : [];
    const linkedDefs = linkedIds.map(id => defIndex[id]).filter(Boolean);

    // Functional node placed at x=460, with a small random vertical offset
    const fnX = 460;
    const fnY = 160 + Math.random() * 100;

    const fnNode = makeNodeFromDef(def, fnX, fnY);

    // Stack linked input nodes to the left, centered on the functional node
    const gap = 140;
    const totalH = (linkedDefs.length - 1) * gap;
    const startY = fnY - totalH / 2;

    const linkedNodes = linkedDefs.map((d, i) =>
      makeNodeFromDef(d, 80, startY + i * gap)
    );

    const linkedEdges: Edge[] = linkedNodes.map((ln, i) => ({
      id: `ae_${ln.id}_${fnNode.id}`,
      source: ln.id,
      target: fnNode.id,
      sourceHandle: 'output',
      targetHandle: 'input',
      style: linkedDefs[i].type === 'knowledge'
        ? 'stroke: #6ee7b7; stroke-width: 1.8'
        : 'stroke: #a5b4fc; stroke-width: 1.8',
    }));

    nodes.update(ns => [...ns, ...linkedNodes, fnNode]);
    edges.update(es => [...es, ...linkedEdges]);
  }

  function clearCanvas() {
    nodes.set([]);
    edges.set([]);
    fileStates.set(new Map());
    selectedNode = null;
    nodeIdCounter = 0;
  }

  // Reactive: recompute canPlay whenever edges or file-upload states change.
  // Uses get(nodes) instead of $nodes to avoid a circular reactive dependency.
  $: {
    const currentEdges = $edges;
    const currentFileStates = $fileStates;
    const nodeMap = new Map(get(nodes).map(n => [n.id, n]));

    nodes.update(ns => {
      let dirty = false;
      const updated = ns.map(n => {
        if (n.type !== 'functional') return n;
        const inEdges = currentEdges.filter(e => e.target === n.id);
        // All incoming input-type nodes must have a file uploaded;
        // knowledge nodes are always considered ready.
        const allReady = inEdges.length > 0 && inEdges.every(e => {
          const src = nodeMap.get(e.source);
          if (!src) return false;
          return src.type === 'input' ? currentFileStates.get(e.source) === true : true;
        });
        const canPlay = allReady && n.data.status !== 'done' && !n.data.isProcessing;
        if (n.data.canPlay === canPlay) return n;
        dirty = true;
        return { ...n, data: { ...n.data, canPlay } };
      });
      return dirty ? updated : ns;
    });
  }

  function playNode(id: string) {
    nodes.update(ns => ns.map(n =>
      n.id === id ? { ...n, data: { ...n.data, isProcessing: true, canPlay: false } } : n
    ));
    if (selectedNode?.id === id) {
      selectedNode = { ...selectedNode, data: { ...selectedNode.data, isProcessing: true, canPlay: false } };
    }
    setTimeout(() => simulateNode(id), 5000);
  }

  function simulateNode(id: string) {
    const currentNodes = get(nodes);
    const targetNode = currentNodes.find(n => n.id === id);
    if (!targetNode || targetNode.data.status === 'done') return;

    // Mark as done
    nodes.update(ns =>
      ns.map(n => n.id === id ? { ...n, data: { ...n.data, status: 'done', isProcessing: false } } : n)
    );
    if (selectedNode?.id === id) {
      selectedNode = { ...selectedNode, data: { ...selectedNode.data, status: 'done', isProcessing: false } };
    }

    // Spawn output nodes to the right
    const defId: string = targetNode.data.defId ?? '';
    const docs = getOutputsForNode(defId);
    if (docs.length === 0) return;

    const baseX = targetNode.position.x + 290;
    const totalHeight = (docs.length - 1) * 140;
    const baseY = targetNode.position.y - totalHeight / 2;

    const newOutputNodes: Node[] = [];
    const newOutputEdges: Edge[] = [];

    docs.forEach((doc, i) => {
      const outNode = makeOutputNode(doc, baseX, baseY + i * 140);
      newOutputNodes.push(outNode);
      newOutputEdges.push({
        id: `oe_${id}_${outNode.id}`,
        source: id,
        target: outNode.id,
        sourceHandle: 'output',
        style: 'stroke: #6ee7b7; stroke-width: 2; stroke-dasharray: 5 3',
      });
    });

    nodes.update(ns => [...ns, ...newOutputNodes]);
    edges.update(es => [...es, ...newOutputEdges]);
  }

  function handleNodeClick(event: CustomEvent<{ node: Node }>) {
    selectedNode = event.detail.node;
  }

  function handlePaneClick() {
    selectedNode = null;
  }

  function runDemoPipeline() {
    clearCanvas();

    setTimeout(() => {
      const defMap = Object.fromEntries(allNodeDefs.map(d => [d.id, d]));

      const makeDone = (def: NodeDefinition, x: number, y: number): Node => {
        const n = makeNodeFromDef(def, x, y);
        if (def.type === 'functional') n.data = { ...n.data, status: 'done' };
        return n;
      };

      // Layout: inputs(60) → fn1(360) → out1(660) → fn2(950) → out2(1250) → fn3(1540) → out3(1840/1990) → fn4(2240) → out4(2540)
      const CY = 240; // center Y for main pipeline

      const excelNode    = makeDone(defMap['in-excel'],      60,  60);
      const rkmNode      = makeDone(defMap['in-rkm-full'],   60, 220);
      const ordersNode   = makeDone(defMap['kn-orders'],     60, 390);
      const formulasNode = makeDone(defMap['kn-formulas'],   60, 540);

      const costNode  = makeDone(defMap['fn-cost'],       360, CY);
      const noteNode  = makeDone(defMap['fn-note'],       950, CY);
      const auditNode = makeDone(defMap['fn-auditor'],   1540, CY);
      const conclNode = makeDone(defMap['fn-conclusion'],2240, CY);

      // Output nodes — sit between functional nodes in the chain
      const costDocs  = getOutputsForNode('fn-cost');   // 1 doc
      const noteDocs  = getOutputsForNode('fn-note');   // 1 doc
      const auditDocs = getOutputsForNode('fn-auditor'); // 2 docs
      const conclDocs = getOutputsForNode('fn-conclusion'); // 1 doc

      // fn-cost → Расчёт себестоимости → fn-note
      const costOut = makeOutputNode(costDocs[0], 660, CY);

      // fn-note → Пояснительная записка → fn-auditor
      const noteOut = makeOutputNode(noteDocs[0], 1250, CY);

      // fn-auditor → Список замечаний (→ fn-conclusion) + Риск-отчёт (side branch)
      const auditOut1 = makeOutputNode(auditDocs[0], 1840, CY - 75); // Список замечаний → продолжение цепи
      const auditOut2 = makeOutputNode(auditDocs[1], 1840, CY + 85); // Риск-отчёт → боковая ветка

      // fn-conclusion → Проект заключения ВП
      const conclOut = makeOutputNode(conclDocs[0], 2540, CY);

      const S = 'stroke-width: 2';
      const SB = 'stroke-width: 2.5';
      const DASH = 'stroke-dasharray: 5 3';

      const allEdges: Edge[] = [
        // Inputs → costNode
        { id: 'e1', source: excelNode.id,    target: costNode.id,  sourceHandle: 'output', targetHandle: 'input', style: `stroke: #a5b4fc; ${S}` },
        { id: 'e2', source: rkmNode.id,      target: costNode.id,  sourceHandle: 'output', targetHandle: 'input', style: `stroke: #a5b4fc; ${S}` },
        { id: 'e3', source: ordersNode.id,   target: costNode.id,  sourceHandle: 'output', targetHandle: 'input', style: `stroke: #6ee7b7; ${S}` },
        { id: 'e4', source: formulasNode.id, target: costNode.id,  sourceHandle: 'output', targetHandle: 'input', style: `stroke: #6ee7b7; ${S}` },
        // costNode → costOut → noteNode
        { id: 'e5', source: costNode.id,  target: costOut.id,  sourceHandle: 'output', targetHandle: 'input', style: `stroke: #6ee7b7; ${SB}; ${DASH}` },
        { id: 'e6', source: costOut.id,   target: noteNode.id, sourceHandle: 'output', targetHandle: 'input', style: `stroke: #a5b4fc; ${SB}` },
        // noteNode → noteOut → auditNode
        { id: 'e7', source: noteNode.id,  target: noteOut.id,  sourceHandle: 'output', targetHandle: 'input', style: `stroke: #6ee7b7; ${SB}; ${DASH}` },
        { id: 'e8', source: noteOut.id,   target: auditNode.id, sourceHandle: 'output', targetHandle: 'input', style: `stroke: #a5b4fc; ${SB}` },
        // auditNode → auditOut1 (main) → conclNode
        { id: 'e9',  source: auditNode.id, target: auditOut1.id, sourceHandle: 'output', targetHandle: 'input', style: `stroke: #6ee7b7; ${SB}; ${DASH}` },
        { id: 'e10', source: auditNode.id, target: auditOut2.id, sourceHandle: 'output', targetHandle: 'input', style: `stroke: #6ee7b7; ${S}; ${DASH}` },
        { id: 'e11', source: auditOut1.id, target: conclNode.id, sourceHandle: 'output', targetHandle: 'input', style: `stroke: #a5b4fc; ${SB}` },
        // conclNode → conclOut
        { id: 'e12', source: conclNode.id, target: conclOut.id, sourceHandle: 'output', targetHandle: 'input', style: `stroke: #6ee7b7; ${SB}; ${DASH}` },
      ];

      nodes.set([excelNode, rkmNode, ordersNode, formulasNode, costNode, noteNode, auditNode, conclNode, costOut, noteOut, auditOut1, auditOut2, conclOut]);
      edges.set(allEdges);
    }, 50);
  }

  function confirmRegen() {
    if (!regenTarget) return;
    const id = regenTarget.id;
    regenTarget = null;

    const currentNodes = get(nodes);
    const currentEdges = get(edges);

    // Find output nodes directly spawned from this functional node and remove them
    const outEdges = currentEdges.filter(e => e.source === id);
    const outputNodeIds = new Set(
      outEdges.map(e => e.target).filter(tid =>
        currentNodes.find(n => n.id === tid && n.type === 'output')
      )
    );
    nodes.update(ns => ns.filter(n => !outputNodeIds.has(n.id)));
    edges.update(es => es.filter(e => !outputNodeIds.has(e.target) && !outputNodeIds.has(e.source)));

    // Reset the functional node to idle so playNode can run it again
    nodes.update(ns => ns.map(n =>
      n.id === id ? { ...n, data: { ...n.data, status: 'idle', isProcessing: false } } : n
    ));
    if (selectedNode?.id === id) {
      selectedNode = { ...selectedNode, data: { ...selectedNode.data, status: 'idle', isProcessing: false } };
    }

    setTimeout(() => playNode(id), 60);
  }

  function handleKeydown(e: KeyboardEvent) {
    if (regenTarget) { if (e.key === 'Escape') regenTarget = null; return; }
    if (premiumNode) { if (e.key === 'Escape') premiumNode = null; return; }
    if (viewerDoc) {
      if (e.key === 'Escape') closeViewer();
      return;
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNode) {
      const id = selectedNode.id;
      nodes.update(ns => ns.filter(n => n.id !== id));
      edges.update(es => es.filter(e => e.source !== id && e.target !== id));
      selectedNode = null;
    }
  }

  $: hasNodes = $nodes.length > 0;
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="layout">
  {#if view === 'projects'}
    <ProjectsView onOpen={openCanvas} />
  {:else}
  <div class="sidebar-wrap" class:sidebar-closed={!sidebarOpen}>
    <Sidebar onAdd={addNode} onOpenProjects={openProjects} onCollapse={() => sidebarOpen = false} />
  </div>

  <div class="canvas-wrap">
    <CollabBar />

    <div class="toolbar">
      {#if !sidebarOpen}
        <button class="btn-sidebar-open" on:click={() => sidebarOpen = true} title="Открыть панель">
          <svg viewBox="0 0 16 16" fill="none" style="width:14px;height:14px">
            <path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      {/if}
      <button class="btn-demo" on:click={runDemoPipeline}>
        ▶ Запустить демо-пайплайн
      </button>
      <button class="btn-clear" on:click={clearCanvas}>
        Очистить
      </button>
    </div>

    <SvelteFlow
      {nodes}
      {edges}
      {nodeTypes}
      fitView
      on:nodeclick={handleNodeClick}
      on:paneclick={handlePaneClick}
      deleteKey="none"
      style="background: #f5f6f8;"
    >
      <Controls position="bottom-right" />
      <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color="#e8eaed" />

      {#if !hasNodes}
        <div class="empty-state">
          <div class="empty-icon">⚡</div>
          <div class="empty-title">Соберите AI-пайплайн из функциональных блоков, входных данных и базы знаний</div>
          <div class="empty-sub">Выберите блок слева или запустите демо-пайплайн, чтобы показать, как output одного шага становится input для следующего.</div>
          <button class="empty-btn" on:click={runDemoPipeline}>▶ Запустить демо-пайплайн</button>
        </div>
      {/if}
    </SvelteFlow>
  </div>

  {#if selectedNode && selectedNode.type !== 'output'}
    <Inspector
      node={selectedNode}
      onClose={() => selectedNode = null}
    />
  {/if}
  {/if}
</div>

<!-- Output document viewer modal -->
{#if viewerDoc}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div class="viewer-overlay" on:click={closeViewer}>
    <div class="viewer-modal" on:click|stopPropagation>
      <div class="viewer-header">
        <div class="viewer-title">
          <span class="viewer-icon">📄</span>
          <span>{viewerDoc.title}</span>
        </div>
        <div class="viewer-actions">
          <button class="viewer-dl-btn" on:click={() => viewerDoc && downloadDoc(viewerDoc)}>
            ↓ Скачать .txt
          </button>
          <button class="viewer-close" on:click={closeViewer}>✕</button>
        </div>
      </div>
      <div class="viewer-body">
        <pre class="viewer-content">{viewerDoc.content}</pre>
      </div>
    </div>
  </div>
{/if}

<!-- Re-generate modal -->
{#if regenTarget}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div class="regen-overlay" on:click={() => regenTarget = null}>
    <div class="regen-modal" on:click|stopPropagation>
      <div class="regen-header">
        <div class="regen-title">
          <span class="regen-title-icon">↻</span>
          Переформировать результат
        </div>
        <button class="regen-close" on:click={() => regenTarget = null}>✕</button>
      </div>

      <div class="regen-node-row">
        <span class="regen-node-icon">{regenTarget.icon}</span>
        <span class="regen-node-label">{regenTarget.label}</span>
      </div>

      <div class="regen-field">
        <label class="regen-label" for="regen-prompt">Дополнительные инструкции <span class="regen-optional">(необязательно)</span></label>
        <textarea
          id="regen-prompt"
          class="regen-textarea"
          placeholder="Уточните задачу или добавьте контекст для ИИ-модели. Например: «Сделай акцент на статьях накладных расходов» или «Проверь соответствие приказу № 200»."
          rows="4"
          bind:value={regenPrompt}
        ></textarea>
      </div>

      <div class="regen-footer">
        <button class="regen-cancel" on:click={() => regenTarget = null}>Отмена</button>
        <button class="regen-confirm" on:click={confirmRegen}>
          <svg viewBox="0 0 16 16" fill="none" style="width:13px;height:13px;flex-shrink:0">
            <path d="M13.5 8A5.5 5.5 0 1 1 8 2.5h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M11 0.5l2.5 2-2.5 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Запустить заново
        </button>
      </div>
    </div>
  </div>
{/if}

<!-- Premium subscription modal -->
{#if premiumNode}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div class="premium-overlay" on:click={() => premiumNode = null}>
    <div class="premium-modal" on:click|stopPropagation>
      <button class="premium-close" on:click={() => premiumNode = null}>✕</button>

      <div class="premium-icon-wrap">
        <span class="premium-node-icon">{premiumNode.icon}</span>
        <span class="premium-lock">🔒</span>
      </div>

      <div class="premium-title">{premiumNode.label}</div>
      <div class="premium-desc">{premiumNode.description}</div>

      <div class="premium-divider"></div>

      <div class="premium-price-label">Стоимость подписки</div>
      <div class="premium-price">
        <span class="premium-amount">100 000 ₽</span>
        <span class="premium-period">/ месяц</span>
      </div>

      <div class="premium-features">
        <div class="premium-feature">✓ Полный анализ ЛНА на соответствие нормативным актам</div>
        <div class="premium-feature">✓ Автоматическое выявление несоответствий и рисков</div>
        <div class="premium-feature">✓ Формирование отчёта с рекомендациями по устранению</div>
        <div class="premium-feature">✓ Обновления нормативной базы в режиме реального времени</div>
      </div>

      <button class="premium-cta">
        Приобрести подписку
      </button>

      <div class="premium-note">Оплата выставляется ежемесячно. Отменить можно в любой момент.</div>
    </div>
  </div>
{/if}

<style>
  .layout {
    display: flex;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .sidebar-wrap {
    flex-shrink: 0;
    overflow: hidden;
    width: 300px;
    transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .sidebar-wrap.sidebar-closed {
    width: 0;
  }

  .canvas-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    position: relative;
    min-width: 0;
  }

  .toolbar {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 10;
    display: flex;
    gap: 8px;
  }

  .btn-demo {
    padding: 8px 16px;
    background: #4f46e5;
    border: none;
    border-radius: 8px;
    color: white;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    box-shadow: 0 2px 8px rgba(79,70,229,0.25);
    transition: all 0.15s;
  }
  .btn-demo:hover { background: #4338ca; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(79,70,229,0.35); }

  .btn-sidebar-open {
    width: 34px;
    height: 34px;
    background: #ffffff;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
    color: #6b7280;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    transition: all 0.15s;
    flex-shrink: 0;
  }
  .btn-sidebar-open:hover { border-color: #c7d0de; color: #111827; background: #f8f9fb; }

  .btn-clear {
    padding: 8px 14px;
    background: #ffffff;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
    color: #6b7280;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.15s;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .btn-clear:hover { border-color: #c7d0de; color: #374151; }

  .empty-state {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    max-width: 480px;
    pointer-events: none;
    z-index: 5;
  }
  .empty-icon { font-size: 44px; margin-bottom: 14px; opacity: 0.45; }
  .empty-title { font-size: 18px; font-weight: 700; color: #374151; margin-bottom: 10px; line-height: 1.4; }
  .empty-sub { font-size: 13px; color: #6b7280; line-height: 1.75; margin-bottom: 22px; }
  .empty-btn {
    pointer-events: all;
    padding: 9px 22px;
    background: #4f46e5;
    border: none;
    border-radius: 8px;
    color: white;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(79,70,229,0.25);
  }
  .empty-btn:hover { background: #4338ca; }

  /* Viewer modal */
  .viewer-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(3px);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px;
  }

  .viewer-modal {
    background: #ffffff;
    border-radius: 14px;
    width: 100%;
    max-width: 720px;
    max-height: 82vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 64px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.08);
    overflow: hidden;
  }

  .viewer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px;
    border-bottom: 1px solid #f0f2f5;
    flex-shrink: 0;
  }

  .viewer-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    font-weight: 700;
    color: #111827;
  }
  .viewer-icon { font-size: 20px; }

  .viewer-actions { display: flex; align-items: center; gap: 8px; }

  .viewer-dl-btn {
    padding: 7px 14px;
    background: #059669;
    border: none;
    border-radius: 7px;
    color: white;
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: background 0.15s;
  }
  .viewer-dl-btn:hover { background: #047857; }

  .viewer-close {
    background: none;
    border: none;
    color: #9ca3af;
    cursor: pointer;
    font-size: 16px;
    padding: 6px 8px;
    border-radius: 6px;
    font-family: inherit;
    transition: color 0.15s, background 0.15s;
    line-height: 1;
  }
  .viewer-close:hover { color: #374151; background: #f3f4f6; }

  .viewer-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px;
    background: #fafafa;
  }

  .viewer-content {
    font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
    font-size: 12.5px;
    line-height: 1.75;
    color: #1e293b;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 0;
  }

  /* Re-generate modal */
  .regen-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.4);
    backdrop-filter: blur(3px);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px;
  }

  .regen-modal {
    background: #ffffff;
    border-radius: 14px;
    width: 100%;
    max-width: 480px;
    box-shadow: 0 24px 64px rgba(0,0,0,0.14), 0 4px 16px rgba(0,0,0,0.07);
    overflow: hidden;
    animation: regenIn 0.16s ease;
  }
  @keyframes regenIn {
    from { opacity: 0; transform: translateY(-10px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .regen-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px 14px;
    border-bottom: 1px solid #f0f2f5;
  }
  .regen-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 700;
    color: #111827;
  }
  .regen-title-icon {
    font-size: 16px;
    color: #4f46e5;
  }
  .regen-close {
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
  .regen-close:hover { color: #374151; background: #f3f4f6; }

  .regen-node-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 20px;
    background: #f8f9fb;
    border-bottom: 1px solid #f0f2f5;
  }
  .regen-node-icon { font-size: 18px; }
  .regen-node-label { font-size: 13px; font-weight: 600; color: #374151; }

  .regen-field {
    padding: 18px 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .regen-label {
    font-size: 12px;
    font-weight: 600;
    color: #374151;
  }
  .regen-optional {
    font-weight: 400;
    color: #9ca3af;
    margin-left: 4px;
  }
  .regen-textarea {
    width: 100%;
    background: #f8f9fb;
    border: 1px solid #e4e8ef;
    border-radius: 9px;
    padding: 10px 13px;
    font-size: 13px;
    color: #111827;
    font-family: inherit;
    line-height: 1.6;
    resize: vertical;
    min-height: 96px;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .regen-textarea:focus {
    border-color: #a5b4fc;
    box-shadow: 0 0 0 3px rgba(165,180,252,0.15);
    background: #fff;
  }
  .regen-textarea::placeholder { color: #c4c9d4; }

  .regen-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 20px 18px;
  }
  .regen-cancel {
    padding: 8px 16px;
    background: none;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
    color: #6b7280;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.15s;
  }
  .regen-cancel:hover { border-color: #c7d0de; color: #374151; background: #f8f9fb; }
  .regen-confirm {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 18px;
    background: #4f46e5;
    border: none;
    border-radius: 8px;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(79,70,229,0.25);
    transition: all 0.15s;
  }
  .regen-confirm:hover { background: #4338ca; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(79,70,229,0.35); }

  /* Premium modal */
  .premium-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(4px);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px;
  }

  .premium-modal {
    position: relative;
    background: #ffffff;
    border-radius: 16px;
    width: 100%;
    max-width: 440px;
    padding: 32px 32px 28px;
    box-shadow: 0 28px 72px rgba(109,40,217,0.18), 0 4px 20px rgba(0,0,0,0.1);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .premium-close {
    position: absolute;
    top: 14px;
    right: 16px;
    background: none;
    border: none;
    color: #c4c9d4;
    cursor: pointer;
    font-size: 15px;
    padding: 6px 8px;
    border-radius: 6px;
    line-height: 1;
    transition: color 0.15s, background 0.15s;
    font-family: inherit;
  }
  .premium-close:hover { color: #4b5563; background: #f0f2f5; }

  .premium-icon-wrap {
    position: relative;
    width: 72px;
    height: 72px;
    margin-bottom: 18px;
  }
  .premium-node-icon {
    font-size: 48px;
    line-height: 72px;
    display: block;
    text-align: center;
    filter: grayscale(30%);
  }
  .premium-lock {
    position: absolute;
    bottom: -4px;
    right: -8px;
    font-size: 22px;
    background: #fff;
    border-radius: 50%;
    line-height: 1;
    padding: 2px;
    box-shadow: 0 2px 6px rgba(0,0,0,0.12);
  }

  .premium-title {
    font-size: 17px;
    font-weight: 700;
    color: #111827;
    margin-bottom: 8px;
    line-height: 1.3;
  }
  .premium-desc {
    font-size: 13px;
    color: #6b7280;
    line-height: 1.65;
    margin-bottom: 22px;
    max-width: 340px;
  }

  .premium-divider {
    width: 100%;
    height: 1px;
    background: #f0f2f5;
    margin-bottom: 20px;
  }

  .premium-price-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: #9ca3af;
    margin-bottom: 8px;
  }
  .premium-price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 22px;
  }
  .premium-amount {
    font-size: 32px;
    font-weight: 800;
    color: #6d28d9;
    line-height: 1;
  }
  .premium-period {
    font-size: 15px;
    color: #9ca3af;
    font-weight: 500;
  }

  .premium-features {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 24px;
    text-align: left;
  }
  .premium-feature {
    font-size: 12px;
    color: #374151;
    line-height: 1.5;
    padding: 7px 12px;
    background: #faf5ff;
    border-radius: 7px;
    border: 1px solid #f3e8ff;
  }

  .premium-cta {
    width: 100%;
    padding: 13px;
    background: linear-gradient(135deg, #7c3aed, #6d28d9);
    border: none;
    border-radius: 10px;
    color: #ffffff;
    font-size: 14px;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(109,40,217,0.35);
    transition: all 0.15s;
    margin-bottom: 12px;
  }
  .premium-cta:hover {
    background: linear-gradient(135deg, #6d28d9, #5b21b6);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(109,40,217,0.4);
  }

  .premium-note {
    font-size: 11px;
    color: #9ca3af;
    line-height: 1.5;
  }

  :global(.svelte-flow) { height: 100% !important; }
  :global(.svelte-flow__controls) {
    background: #ffffff;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.08);
  }
  :global(.svelte-flow__controls-button) {
    background: #ffffff;
    border-color: #f0f2f5;
    color: #6b7280;
  }
  :global(.svelte-flow__controls-button:hover) { background: #f8f9fb; color: #111827; }
  :global(.svelte-flow__edge-path) { stroke-width: 2; }
</style>
