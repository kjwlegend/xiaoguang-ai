# Diff Details

Date : 2024-12-06 02:42:41

Directory d:\\codes\\ChatGPT-Next-Web\\app\\boss-mod

Total : 73 files,  1612 codes, 67 comments, 455 blanks, all 2134 lines

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [app/(applications)/tarot/components/Card.tsx](/app/(applications)/tarot/components/Card.tsx) | TypeScript JSX | -88 | -2 | -8 | -98 |
| [app/(applications)/tarot/components/Deck.tsx](/app/(applications)/tarot/components/Deck.tsx) | TypeScript JSX | -298 | -11 | -30 | -339 |
| [app/(applications)/tarot/components/QuestionInput.tsx](/app/(applications)/tarot/components/QuestionInput.tsx) | TypeScript JSX | -165 | -7 | -26 | -198 |
| [app/(applications)/tarot/components/Spread.tsx](/app/(applications)/tarot/components/Spread.tsx) | TypeScript JSX | -134 | -5 | -17 | -156 |
| [app/(applications)/tarot/constants/tarotCards.ts](/app/(applications)/tarot/constants/tarotCards.ts) | TypeScript | -975 | -63 | -56 | -1,094 |
| [app/(applications)/tarot/constants/tarotSpreads.ts](/app/(applications)/tarot/constants/tarotSpreads.ts) | TypeScript | -948 | -2 | -12 | -962 |
| [app/(applications)/tarot/hooks/useFadeInAnimation.ts](/app/(applications)/tarot/hooks/useFadeInAnimation.ts) | TypeScript | -20 | 0 | -6 | -26 |
| [app/(applications)/tarot/libs/TarotCard.ts](/app/(applications)/tarot/libs/TarotCard.ts) | TypeScript | -20 | -21 | -3 | -44 |
| [app/(applications)/tarot/libs/TarotDeck.ts](/app/(applications)/tarot/libs/TarotDeck.ts) | TypeScript | -50 | -5 | -10 | -65 |
| [app/(applications)/tarot/libs/TarotPosition.ts](/app/(applications)/tarot/libs/TarotPosition.ts) | TypeScript | -22 | -2 | -3 | -27 |
| [app/(applications)/tarot/libs/TarotSpread.ts](/app/(applications)/tarot/libs/TarotSpread.ts) | TypeScript | -18 | -2 | -2 | -22 |
| [app/(applications)/tarot/libs/gameLogic.ts](/app/(applications)/tarot/libs/gameLogic.ts) | TypeScript | -106 | -5 | -13 | -124 |
| [app/(applications)/tarot/notes.md](/app/(applications)/tarot/notes.md) | Markdown | -22 | 0 | -13 | -35 |
| [app/(applications)/tarot/page.tsx](/app/(applications)/tarot/page.tsx) | TypeScript JSX | -41 | -2 | -8 | -51 |
| [app/(applications)/tarot/services/InterpretService.ts](/app/(applications)/tarot/services/InterpretService.ts) | TypeScript | -71 | -13 | -8 | -92 |
| [app/(applications)/tarot/services/QuestionTypeClassifier.ts](/app/(applications)/tarot/services/QuestionTypeClassifier.ts) | TypeScript | -31 | -1 | -6 | -38 |
| [app/(applications)/tarot/services/TarotSpreadSelector.ts](/app/(applications)/tarot/services/TarotSpreadSelector.ts) | TypeScript | -63 | -2 | -16 | -81 |
| [app/(applications)/tarot/store/tarot.ts](/app/(applications)/tarot/store/tarot.ts) | TypeScript | -168 | -18 | -8 | -194 |
| [app/(applications)/tarot/styles/Card.module.scss](/app/(applications)/tarot/styles/Card.module.scss) | SCSS | -60 | -8 | -10 | -78 |
| [app/(applications)/tarot/styles/Deck.module.scss](/app/(applications)/tarot/styles/Deck.module.scss) | SCSS | -77 | -4 | -11 | -92 |
| [app/(applications)/tarot/styles/QuestionInput.module.scss](/app/(applications)/tarot/styles/QuestionInput.module.scss) | SCSS | -101 | -4 | -12 | -117 |
| [app/(applications)/tarot/styles/Spread.module.scss](/app/(applications)/tarot/styles/Spread.module.scss) | SCSS | -88 | -7 | -13 | -108 |
| [app/(applications)/tarot/styles/common.module.scss](/app/(applications)/tarot/styles/common.module.scss) | SCSS | -19 | 0 | -2 | -21 |
| [app/(applications)/tarot/styles/layout.module.scss](/app/(applications)/tarot/styles/layout.module.scss) | SCSS | -75 | -8 | -8 | -91 |
| [app/(applications)/tarot/types/TarotCard.ts](/app/(applications)/tarot/types/TarotCard.ts) | TypeScript | -15 | -1 | -1 | -17 |
| [app/(applications)/tarot/types/TarotDeck.ts](/app/(applications)/tarot/types/TarotDeck.ts) | TypeScript | -6 | -1 | -2 | -9 |
| [app/(applications)/tarot/types/TarotPosition.ts](/app/(applications)/tarot/types/TarotPosition.ts) | TypeScript | -8 | -2 | -2 | -12 |
| [app/(applications)/tarot/types/TarotSpread.ts](/app/(applications)/tarot/types/TarotSpread.ts) | TypeScript | -7 | -1 | -2 | -10 |
| [app/boss-mod/components/agent-control/AgentControlPanel.tsx](/app/boss-mod/components/agent-control/AgentControlPanel.tsx) | TypeScript JSX | 239 | 10 | 19 | 268 |
| [app/boss-mod/components/agent-control/SystemStatus.tsx](/app/boss-mod/components/agent-control/SystemStatus.tsx) | TypeScript JSX | 25 | 0 | 3 | 28 |
| [app/boss-mod/components/agent-control/TaskDetailDrawer.tsx](/app/boss-mod/components/agent-control/TaskDetailDrawer.tsx) | TypeScript JSX | 0 | 1 | 1 | 2 |
| [app/boss-mod/components/agent-control/TaskQueue.tsx](/app/boss-mod/components/agent-control/TaskQueue.tsx) | TypeScript JSX | 103 | 1 | 10 | 114 |
| [app/boss-mod/components/output/FilePreview.tsx](/app/boss-mod/components/output/FilePreview.tsx) | TypeScript JSX | 26 | 0 | 7 | 33 |
| [app/boss-mod/components/output/FileTree.tsx](/app/boss-mod/components/output/FileTree.tsx) | TypeScript JSX | 143 | 1 | 17 | 161 |
| [app/boss-mod/components/output/OutputFilesPanel.tsx](/app/boss-mod/components/output/OutputFilesPanel.tsx) | TypeScript JSX | 54 | 7 | 7 | 68 |
| [app/boss-mod/components/workspace/ActionsView.tsx](/app/boss-mod/components/workspace/ActionsView.tsx) | TypeScript JSX | 435 | 7 | 23 | 465 |
| [app/boss-mod/components/workspace/ExecutionControl.tsx](/app/boss-mod/components/workspace/ExecutionControl.tsx) | TypeScript JSX | 104 | 11 | 17 | 132 |
| [app/boss-mod/components/workspace/MemoryView.tsx](/app/boss-mod/components/workspace/MemoryView.tsx) | TypeScript JSX | 250 | 10 | 18 | 278 |
| [app/boss-mod/components/workspace/PlanningView.tsx](/app/boss-mod/components/workspace/PlanningView.tsx) | TypeScript JSX | 325 | 10 | 24 | 359 |
| [app/boss-mod/components/workspace/ToolsView.tsx](/app/boss-mod/components/workspace/ToolsView.tsx) | TypeScript JSX | 109 | 2 | 8 | 119 |
| [app/boss-mod/components/workspace/index.tsx](/app/boss-mod/components/workspace/index.tsx) | TypeScript JSX | 26 | 3 | 4 | 33 |
| [app/boss-mod/layout.tsx](/app/boss-mod/layout.tsx) | TypeScript JSX | 35 | 3 | 8 | 46 |
| [app/boss-mod/page.tsx](/app/boss-mod/page.tsx) | TypeScript JSX | 29 | 0 | 6 | 35 |
| [app/boss-mod/readme.md](/app/boss-mod/readme.md) | Markdown | 356 | 0 | 94 | 450 |
| [app/boss-mod/services/actions/index.ts](/app/boss-mod/services/actions/index.ts) | TypeScript | 27 | 2 | 3 | 32 |
| [app/boss-mod/services/doc.md](/app/boss-mod/services/doc.md) | Markdown | 16 | 0 | 1 | 17 |
| [app/boss-mod/services/execution/agent.ts](/app/boss-mod/services/execution/agent.ts) | TypeScript | 227 | 16 | 35 | 278 |
| [app/boss-mod/services/execution/index.ts](/app/boss-mod/services/execution/index.ts) | TypeScript | 22 | 5 | 5 | 32 |
| [app/boss-mod/services/execution/prompts.ts](/app/boss-mod/services/execution/prompts.ts) | TypeScript | 38 | 0 | 12 | 50 |
| [app/boss-mod/services/execution/scheduler.ts](/app/boss-mod/services/execution/scheduler.ts) | TypeScript | 181 | 15 | 30 | 226 |
| [app/boss-mod/services/execution/tool-executor.ts](/app/boss-mod/services/execution/tool-executor.ts) | TypeScript | 51 | 6 | 8 | 65 |
| [app/boss-mod/services/execution/types.ts](/app/boss-mod/services/execution/types.ts) | TypeScript | 92 | 1 | 12 | 105 |
| [app/boss-mod/services/llm/service.ts](/app/boss-mod/services/llm/service.ts) | TypeScript | 64 | 0 | 10 | 74 |
| [app/boss-mod/services/llm/types.ts](/app/boss-mod/services/llm/types.ts) | TypeScript | 47 | 0 | 5 | 52 |
| [app/boss-mod/services/memory/index.ts](/app/boss-mod/services/memory/index.ts) | TypeScript | 341 | 34 | 80 | 455 |
| [app/boss-mod/services/memory/types.ts](/app/boss-mod/services/memory/types.ts) | TypeScript | 69 | 3 | 8 | 80 |
| [app/boss-mod/services/planning/__tests__/planning.test.ts](/app/boss-mod/services/planning/__tests__/planning.test.ts) | TypeScript | 174 | 4 | 20 | 198 |
| [app/boss-mod/services/planning/errors.ts](/app/boss-mod/services/planning/errors.ts) | TypeScript | 12 | 0 | 1 | 13 |
| [app/boss-mod/services/planning/index.ts](/app/boss-mod/services/planning/index.ts) | TypeScript | 182 | 23 | 40 | 245 |
| [app/boss-mod/services/planning/llm.ts](/app/boss-mod/services/planning/llm.ts) | TypeScript | 136 | 20 | 35 | 191 |
| [app/boss-mod/services/planning/parser.ts](/app/boss-mod/services/planning/parser.ts) | TypeScript | 109 | 5 | 14 | 128 |
| [app/boss-mod/services/planning/prompts.ts](/app/boss-mod/services/planning/prompts.ts) | TypeScript | 34 | 0 | 8 | 42 |
| [app/boss-mod/services/planning/reflection.ts](/app/boss-mod/services/planning/reflection.ts) | TypeScript | 215 | 18 | 41 | 274 |
| [app/boss-mod/services/planning/types.ts](/app/boss-mod/services/planning/types.ts) | TypeScript | 55 | 0 | 7 | 62 |
| [app/boss-mod/services/planning/validator.ts](/app/boss-mod/services/planning/validator.ts) | TypeScript | 124 | 7 | 22 | 153 |
| [app/boss-mod/services/tasks/manager.ts](/app/boss-mod/services/tasks/manager.ts) | TypeScript | 50 | 7 | 11 | 68 |
| [app/boss-mod/services/tasks/queue.ts](/app/boss-mod/services/tasks/queue.ts) | TypeScript | 100 | 14 | 21 | 135 |
| [app/boss-mod/services/tasks/types.ts](/app/boss-mod/services/tasks/types.ts) | TypeScript | 29 | 0 | 3 | 32 |
| [app/boss-mod/services/tools/implementations/file.ts](/app/boss-mod/services/tools/implementations/file.ts) | TypeScript | 352 | 13 | 20 | 385 |
| [app/boss-mod/services/tools/index.ts](/app/boss-mod/services/tools/index.ts) | TypeScript | 35 | 0 | 9 | 44 |
| [app/boss-mod/services/tools/registry.ts](/app/boss-mod/services/tools/registry.ts) | TypeScript | 88 | 5 | 19 | 112 |
| [app/boss-mod/services/tools/types.ts](/app/boss-mod/services/tools/types.ts) | TypeScript | 55 | 0 | 5 | 60 |
| [app/boss-mod/types/index.ts](/app/boss-mod/types/index.ts) | TypeScript | 124 | 0 | 12 | 136 |

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details