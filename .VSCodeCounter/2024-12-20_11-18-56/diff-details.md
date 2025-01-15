# Diff Details

Date : 2024-12-20 11:18:56

Directory d:\\Codes\\ChatGPT-Next-Web\\app\\(applications)\\tarot

Total : 91 files,  -5651 codes, -470 comments, -1165 blanks, all -7286 lines

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [app/(applications)/tarot/components/Card.tsx](/app/(applications)/tarot/components/Card.tsx) | TypeScript JSX | 105 | 2 | 8 | 115 |
| [app/(applications)/tarot/components/Deck.tsx](/app/(applications)/tarot/components/Deck.tsx) | TypeScript JSX | 339 | 25 | 40 | 404 |
| [app/(applications)/tarot/components/GetDraws.tsx](/app/(applications)/tarot/components/GetDraws.tsx) | TypeScript JSX | 181 | 6 | 16 | 203 |
| [app/(applications)/tarot/components/QuestionInput.tsx](/app/(applications)/tarot/components/QuestionInput.tsx) | TypeScript JSX | 216 | 12 | 36 | 264 |
| [app/(applications)/tarot/components/Spread.tsx](/app/(applications)/tarot/components/Spread.tsx) | TypeScript JSX | 282 | 8 | 32 | 322 |
| [app/(applications)/tarot/constants/tarotCards.ts](/app/(applications)/tarot/constants/tarotCards.ts) | TypeScript | 975 | 63 | 56 | 1,094 |
| [app/(applications)/tarot/constants/tarotSpreads.ts](/app/(applications)/tarot/constants/tarotSpreads.ts) | TypeScript | 818 | 2 | 12 | 832 |
| [app/(applications)/tarot/hooks/useFadeInAnimation.ts](/app/(applications)/tarot/hooks/useFadeInAnimation.ts) | TypeScript | 20 | 0 | 6 | 26 |
| [app/(applications)/tarot/libs/TarotCard.ts](/app/(applications)/tarot/libs/TarotCard.ts) | TypeScript | 20 | 21 | 3 | 44 |
| [app/(applications)/tarot/libs/TarotDeck.ts](/app/(applications)/tarot/libs/TarotDeck.ts) | TypeScript | 50 | 5 | 10 | 65 |
| [app/(applications)/tarot/libs/TarotPosition.ts](/app/(applications)/tarot/libs/TarotPosition.ts) | TypeScript | 22 | 2 | 3 | 27 |
| [app/(applications)/tarot/libs/TarotSpread.ts](/app/(applications)/tarot/libs/TarotSpread.ts) | TypeScript | 18 | 2 | 2 | 22 |
| [app/(applications)/tarot/libs/gameLogic.ts](/app/(applications)/tarot/libs/gameLogic.ts) | TypeScript | 105 | 6 | 13 | 124 |
| [app/(applications)/tarot/notes.md](/app/(applications)/tarot/notes.md) | Markdown | 22 | 0 | 13 | 35 |
| [app/(applications)/tarot/page.tsx](/app/(applications)/tarot/page.tsx) | TypeScript JSX | 65 | 3 | 9 | 77 |
| [app/(applications)/tarot/services/InterpretService.ts](/app/(applications)/tarot/services/InterpretService.ts) | TypeScript | 68 | 15 | 9 | 92 |
| [app/(applications)/tarot/services/QuestionTypeClassifier.ts](/app/(applications)/tarot/services/QuestionTypeClassifier.ts) | TypeScript | 30 | 2 | 6 | 38 |
| [app/(applications)/tarot/services/TarotSpreadSelector.ts](/app/(applications)/tarot/services/TarotSpreadSelector.ts) | TypeScript | 62 | 3 | 16 | 81 |
| [app/(applications)/tarot/store/tarot.ts](/app/(applications)/tarot/store/tarot.ts) | TypeScript | 167 | 19 | 8 | 194 |
| [app/(applications)/tarot/styles/Card.module.scss](/app/(applications)/tarot/styles/Card.module.scss) | SCSS | 60 | 9 | 10 | 79 |
| [app/(applications)/tarot/styles/Deck.module.scss](/app/(applications)/tarot/styles/Deck.module.scss) | SCSS | 87 | 4 | 14 | 105 |
| [app/(applications)/tarot/styles/QuestionInput.module.scss](/app/(applications)/tarot/styles/QuestionInput.module.scss) | SCSS | 128 | 5 | 20 | 153 |
| [app/(applications)/tarot/styles/Spread.module.scss](/app/(applications)/tarot/styles/Spread.module.scss) | SCSS | 101 | 9 | 17 | 127 |
| [app/(applications)/tarot/styles/common.module.scss](/app/(applications)/tarot/styles/common.module.scss) | SCSS | 70 | 3 | 11 | 84 |
| [app/(applications)/tarot/styles/layout.module.scss](/app/(applications)/tarot/styles/layout.module.scss) | SCSS | 100 | 8 | 11 | 119 |
| [app/(applications)/tarot/types/TarotCard.ts](/app/(applications)/tarot/types/TarotCard.ts) | TypeScript | 15 | 1 | 1 | 17 |
| [app/(applications)/tarot/types/TarotDeck.ts](/app/(applications)/tarot/types/TarotDeck.ts) | TypeScript | 6 | 1 | 2 | 9 |
| [app/(applications)/tarot/types/TarotPosition.ts](/app/(applications)/tarot/types/TarotPosition.ts) | TypeScript | 8 | 2 | 2 | 12 |
| [app/(applications)/tarot/types/TarotSpread.ts](/app/(applications)/tarot/types/TarotSpread.ts) | TypeScript | 7 | 1 | 2 | 10 |
| [app/boss-mod/components/agent-control/AgentControlPanel.tsx](/app/boss-mod/components/agent-control/AgentControlPanel.tsx) | TypeScript JSX | -272 | -37 | -42 | -351 |
| [app/boss-mod/components/agent-control/ModelSelector.tsx](/app/boss-mod/components/agent-control/ModelSelector.tsx) | TypeScript JSX | -92 | -1 | -8 | -101 |
| [app/boss-mod/components/agent-control/SystemStatus.tsx](/app/boss-mod/components/agent-control/SystemStatus.tsx) | TypeScript JSX | -90 | -4 | -12 | -106 |
| [app/boss-mod/components/agent-control/TaskDetailDrawer.tsx](/app/boss-mod/components/agent-control/TaskDetailDrawer.tsx) | TypeScript JSX | 0 | -1 | -1 | -2 |
| [app/boss-mod/components/agent-control/TaskQueue.tsx](/app/boss-mod/components/agent-control/TaskQueue.tsx) | TypeScript JSX | -108 | -3 | -10 | -121 |
| [app/boss-mod/components/agent-control/UserStats.tsx](/app/boss-mod/components/agent-control/UserStats.tsx) | TypeScript JSX | -85 | -5 | -11 | -101 |
| [app/boss-mod/components/output/FilePreview.tsx](/app/boss-mod/components/output/FilePreview.tsx) | TypeScript JSX | -74 | 0 | -12 | -86 |
| [app/boss-mod/components/output/FileTree.tsx](/app/boss-mod/components/output/FileTree.tsx) | TypeScript JSX | -226 | -18 | -29 | -273 |
| [app/boss-mod/components/output/OutputFilesPanel.tsx](/app/boss-mod/components/output/OutputFilesPanel.tsx) | TypeScript JSX | -78 | -6 | -8 | -92 |
| [app/boss-mod/components/workbench/index.tsx](/app/boss-mod/components/workbench/index.tsx) | TypeScript JSX | -310 | -33 | -43 | -386 |
| [app/boss-mod/components/workspace/ActionsView.tsx](/app/boss-mod/components/workspace/ActionsView.tsx) | TypeScript JSX | -381 | -9 | -21 | -411 |
| [app/boss-mod/components/workspace/MemoryView.tsx](/app/boss-mod/components/workspace/MemoryView.tsx) | TypeScript JSX | -488 | -18 | -35 | -541 |
| [app/boss-mod/components/workspace/PlanningView.tsx](/app/boss-mod/components/workspace/PlanningView.tsx) | TypeScript JSX | -659 | -43 | -81 | -783 |
| [app/boss-mod/components/workspace/ToolsView.tsx](/app/boss-mod/components/workspace/ToolsView.tsx) | TypeScript JSX | -109 | -2 | -8 | -119 |
| [app/boss-mod/contexts/service-context.tsx](/app/boss-mod/contexts/service-context.tsx) | TypeScript JSX | -34 | -2 | -9 | -45 |
| [app/boss-mod/contexts/workspace.tsx](/app/boss-mod/contexts/workspace.tsx) | TypeScript JSX | -53 | -2 | -10 | -65 |
| [app/boss-mod/layout.tsx](/app/boss-mod/layout.tsx) | TypeScript JSX | -41 | -3 | -8 | -52 |
| [app/boss-mod/page.tsx](/app/boss-mod/page.tsx) | TypeScript JSX | -29 | 0 | -6 | -35 |
| [app/boss-mod/readme.md](/app/boss-mod/readme.md) | Markdown | -463 | 0 | -122 | -585 |
| [app/boss-mod/services/doc.md](/app/boss-mod/services/doc.md) | Markdown | -16 | 0 | -1 | -17 |
| [app/boss-mod/services/execution/agent.ts](/app/boss-mod/services/execution/agent.ts) | TypeScript | -618 | -54 | -94 | -766 |
| [app/boss-mod/services/execution/cache.ts](/app/boss-mod/services/execution/cache.ts) | TypeScript | -37 | -5 | -9 | -51 |
| [app/boss-mod/services/execution/parser.ts](/app/boss-mod/services/execution/parser.ts) | TypeScript | -161 | -9 | -24 | -194 |
| [app/boss-mod/services/execution/prompts.ts](/app/boss-mod/services/execution/prompts.ts) | TypeScript | -194 | 0 | -38 | -232 |
| [app/boss-mod/services/execution/scheduler.ts](/app/boss-mod/services/execution/scheduler.ts) | TypeScript | -186 | -15 | -31 | -232 |
| [app/boss-mod/services/execution/tool-executor.ts](/app/boss-mod/services/execution/tool-executor.ts) | TypeScript | -67 | -7 | -10 | -84 |
| [app/boss-mod/services/execution/types.ts](/app/boss-mod/services/execution/types.ts) | TypeScript | -96 | -2 | -8 | -106 |
| [app/boss-mod/services/memory/index.ts](/app/boss-mod/services/memory/index.ts) | TypeScript | -835 | -90 | -168 | -1,093 |
| [app/boss-mod/services/memory/types.ts](/app/boss-mod/services/memory/types.ts) | TypeScript | -31 | -3 | -6 | -40 |
| [app/boss-mod/services/output/service.ts](/app/boss-mod/services/output/service.ts) | TypeScript | -266 | -27 | -47 | -340 |
| [app/boss-mod/services/output/types.ts](/app/boss-mod/services/output/types.ts) | TypeScript | -60 | -5 | -13 | -78 |
| [app/boss-mod/services/planning/errors.ts](/app/boss-mod/services/planning/errors.ts) | TypeScript | -18 | 0 | -2 | -20 |
| [app/boss-mod/services/planning/index.ts](/app/boss-mod/services/planning/index.ts) | TypeScript | -432 | -64 | -91 | -587 |
| [app/boss-mod/services/planning/llm.ts](/app/boss-mod/services/planning/llm.ts) | TypeScript | -211 | -19 | -44 | -274 |
| [app/boss-mod/services/planning/parser.ts](/app/boss-mod/services/planning/parser.ts) | TypeScript | -170 | -13 | -24 | -207 |
| [app/boss-mod/services/planning/prompts.ts](/app/boss-mod/services/planning/prompts.ts) | TypeScript | -77 | 0 | -15 | -92 |
| [app/boss-mod/services/planning/reflection.ts](/app/boss-mod/services/planning/reflection.ts) | TypeScript | -217 | -19 | -38 | -274 |
| [app/boss-mod/services/planning/types.ts](/app/boss-mod/services/planning/types.ts) | TypeScript | -16 | 0 | -3 | -19 |
| [app/boss-mod/services/planning/validator.ts](/app/boss-mod/services/planning/validator.ts) | TypeScript | -126 | -7 | -23 | -156 |
| [app/boss-mod/services/service-manager.ts](/app/boss-mod/services/service-manager.ts) | TypeScript | -348 | -31 | -63 | -442 |
| [app/boss-mod/services/storage/indexed-db.ts](/app/boss-mod/services/storage/indexed-db.ts) | TypeScript | -166 | -8 | -31 | -205 |
| [app/boss-mod/services/storage/types.ts](/app/boss-mod/services/storage/types.ts) | TypeScript | -50 | -5 | -11 | -66 |
| [app/boss-mod/services/tasks/manager-types.ts](/app/boss-mod/services/tasks/manager-types.ts) | TypeScript | -16 | -4 | -5 | -25 |
| [app/boss-mod/services/tasks/manager.ts](/app/boss-mod/services/tasks/manager.ts) | TypeScript | -152 | -38 | -40 | -230 |
| [app/boss-mod/services/tasks/queue-types.ts](/app/boss-mod/services/tasks/queue-types.ts) | TypeScript | -28 | -5 | -8 | -41 |
| [app/boss-mod/services/tasks/queue.ts](/app/boss-mod/services/tasks/queue.ts) | TypeScript | -199 | -19 | -31 | -249 |
| [app/boss-mod/services/tasks/types.ts](/app/boss-mod/services/tasks/types.ts) | TypeScript | -23 | 0 | -4 | -27 |
| [app/boss-mod/services/tools/implementations/file.ts](/app/boss-mod/services/tools/implementations/file.ts) | TypeScript | -97 | -3 | -5 | -105 |
| [app/boss-mod/services/tools/implementations/weather.ts](/app/boss-mod/services/tools/implementations/weather.ts) | TypeScript | -222 | -13 | -15 | -250 |
| [app/boss-mod/services/tools/index.ts](/app/boss-mod/services/tools/index.ts) | TypeScript | -36 | 0 | -10 | -46 |
| [app/boss-mod/services/tools/registry.ts](/app/boss-mod/services/tools/registry.ts) | TypeScript | -104 | -6 | -19 | -129 |
| [app/boss-mod/services/tools/types.ts](/app/boss-mod/services/tools/types.ts) | TypeScript | -59 | 0 | -6 | -65 |
| [app/boss-mod/services/vector-store/api-embeddings.ts](/app/boss-mod/services/vector-store/api-embeddings.ts) | TypeScript | -98 | -4 | -23 | -125 |
| [app/boss-mod/services/vector-store/in-memory.ts](/app/boss-mod/services/vector-store/in-memory.ts) | TypeScript | -43 | -2 | -9 | -54 |
| [app/boss-mod/services/vector-store/types.ts](/app/boss-mod/services/vector-store/types.ts) | TypeScript | -18 | 0 | -2 | -20 |
| [app/boss-mod/services/workspace/manager.ts](/app/boss-mod/services/workspace/manager.ts) | TypeScript | -367 | -32 | -62 | -461 |
| [app/boss-mod/services/workspace/types.ts](/app/boss-mod/services/workspace/types.ts) | TypeScript | -46 | -3 | -9 | -58 |
| [app/boss-mod/stores/concurrency.ts](/app/boss-mod/stores/concurrency.ts) | TypeScript | -18 | 0 | -3 | -21 |
| [app/boss-mod/types/index.ts](/app/boss-mod/types/index.ts) | TypeScript | -199 | -6 | -18 | -223 |
| [app/boss-mod/utils/common.ts](/app/boss-mod/utils/common.ts) | TypeScript | -67 | -4 | -8 | -79 |
| [app/boss-mod/workbench/page.tsx](/app/boss-mod/workbench/page.tsx) | TypeScript JSX | -4 | 0 | -2 | -6 |
| [app/boss-mod/workbench/template.tsx](/app/boss-mod/workbench/template.tsx) | TypeScript JSX | -12 | 0 | -4 | -16 |

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details