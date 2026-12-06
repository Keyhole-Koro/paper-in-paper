import { describe, expect, it, vi } from 'vitest';

// The core entry is for hosts without React: loading it must not load React. These mocks make
// any run-time import of React in its module graph throw (type-only imports are erased).
vi.mock('react', () => {
  throw new Error('the core entry loaded react');
});
vi.mock('react-dom', () => {
  throw new Error('the core entry loaded react-dom');
});
vi.mock('react/jsx-runtime', () => {
  throw new Error('the core entry loaded react/jsx-runtime');
});

const core = await import('../../src/lib/headless');

function papersOf(childCount: number) {
  const ids = Array.from({ length: childCount }, (_, i) => `p${i}`);
  return {
    ids,
    papers: [
      { id: 'root', title: 'Root', description: '', content: null, parentId: null, childIds: ids },
      ...ids.map((id) => ({ id, title: `Paper ${id}`, description: '', content: null, parentId: 'root', childIds: [] })),
    ],
  };
}

describe('the core entry', () => {
  it('loads without React', () => {
    expect(typeof core.createPaperStore).toBe('function');
    expect(typeof core.computeCanvasLayout).toBe('function');
    expect(typeof core.buildIndexLabels).toBe('function');
  });

  it('lays out the open papers inside the canvas', () => {
    const { ids, papers } = papersOf(2);
    const config = core.resolvePaperCanvasConfig();
    const store = core.createPaperStore({ state: core.createInitialState(core.buildPaperMap(papers), config), config });
    store.setCanvasSize({ width: 1200, height: 800 });
    store.dispatchAll(ids.map((id) => ({ type: 'OPEN_NODE', parentId: 'root', childId: id }) as const));

    const { layout, rootId } = store.getSnapshot();
    expect(rootId).toBe('root');
    expect([...layout.entries.keys()]).toEqual(['root', ...ids]);
    for (const id of ids) {
      const rect = layout.entries.get(id)!.allocatedRect;
      expect(rect.width).toBeGreaterThan(0);
      expect(rect.height).toBeGreaterThan(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(1200);
      expect(rect.y + rect.height).toBeLessThanOrEqual(800);
    }
  });

  it('folds papers into index labels when the canvas runs out of room', () => {
    const { ids, papers } = papersOf(8);
    const config = core.resolvePaperCanvasConfig();
    const store = core.createPaperStore({ state: core.createInitialState(core.buildPaperMap(papers), config), config });
    store.setCanvasSize({ width: 640, height: 480 });
    for (const id of ids) store.dispatch({ type: 'OPEN_NODE', parentId: 'root', childId: id });
    // Interactions elsewhere, so the papers just opened are no longer protected.
    for (let i = 0; i <= config.attention.protectInteractions; i += 1) store.dispatch({ type: 'FOCUS_NODE', nodeId: 'root' });

    const { state, indexLabels } = store.getSnapshot();
    expect(state.indexedContentIds.size).toBeGreaterThan(0);
    expect(indexLabels.length).toBeGreaterThan(0);
    for (const label of indexLabels) expect(ids).toContain(label.id);

    const tone = core.getPaperTone(core.resolveColorContextOf(state.paperMap, indexLabels[0].id), { scheme: 'light' });
    expect(tone.headerBackground).toMatch(/\S/);
  });
});
