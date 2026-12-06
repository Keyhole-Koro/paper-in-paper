// `@keyhole-koro/paper-in-paper/core`: the canvas without React.
//
// Everything that decides what is open and where it goes — the reducer, attention, layout,
// space management and index labels — as plain TypeScript, for a host that draws the papers
// itself (vanilla DOM, another framework, a server). Nothing here imports React at run time:
// `Paper.content` is typed as a ReactNode, but the core never looks inside it, so any value works.
//
//   const config = resolvePaperCanvasConfig();
//   const store = createPaperStore({ state: createInitialState(buildPaperMap(papers), config), config });
//   store.setCanvasSize({ width, height });
//   store.dispatch({ type: 'OPEN_NODE', parentId: 'root', childId: 'a' });
//   const { layout, indexLabels } = store.getSnapshot();   // rects to draw, tabs for indexed papers

// Store: dispatch commands, get the settled state, its layout and the index labels.
export { createPaperStore } from './react/store/createPaperStore';
export type { CreatePaperStoreOptions, PaperStore, PaperStoreSnapshot } from './react/store/createPaperStore';

// Commands and state.
export { createInitialState, reduce } from './core/commands';
export type { Command, DefaultOpenState, ReduceOptions } from './core/commands';

// Layout and space management, for hosts that drive them without the store.
export { CHILD_DIVIDER_PX, CONTENT_ID, computeCanvasLayout } from './core/layout';
export type { CanvasLayout, CanvasSize, LayoutRect, NodeLayoutEntry, NodeRoomLayout } from './core/layout';
export { settleSpace } from './core/spaceManagement';
export type { SettledState } from './core/spaceManagement';
export type { NodeLayoutPolicy } from './core/nodeLayoutPolicy';

// Index labels: the tabs that stand in for indexed papers.
export { buildIndexLabels, stabilizeIndexLabels } from './react/internal/indexLabels';
export type { IndexLabelNode } from './react/internal/indexLabels';

// Colours, the same tones the React canvas uses.
export { getPaperTone, resolveColorContextOf } from './react/internal/paperColors';
export type { PaperColorContext, PaperColorScheme, PaperTone } from './react/internal/paperColors';

// Config.
export { defaultPaperCanvasConfig, resolvePaperCanvasConfig } from './config/paperCanvasConfig';
export type { PaperCanvasConfig, PaperCanvasConfigInput } from './config/paperCanvasConfig';

// Data.
export { buildPaperMap, checkTreeInvariants, findRootId, getAncestorIds, getDescendantIds } from './core/tree';
export { PaperMapBuilder } from './core/paperMapBuilder';
export type { ExpansionMap, Paper, PaperContent, PaperId, PaperMap, PaperViewState, PinnedLayout } from './core/types';
