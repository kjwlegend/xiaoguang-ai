# Diff Details

Date : 2024-12-12 23:36:54

Directory d:\\codes\\ChatGPT-Next-Web\\app\\boss-mod

Total : 57 files,  2580 codes, 237 comments, 431 blanks, all 3248 lines

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [app/boss-mod/components/agent-control/AgentControlPanel.tsx](/app/boss-mod/components/agent-control/AgentControlPanel.tsx) | TypeScript JSX | -3 | 11 | 19 | 27 |
| [app/boss-mod/components/agent-control/ModelSelector.tsx](/app/boss-mod/components/agent-control/ModelSelector.tsx) | TypeScript JSX | 92 | 1 | 8 | 101 |
| [app/boss-mod/components/agent-control/SystemStatus.tsx](/app/boss-mod/components/agent-control/SystemStatus.tsx) | TypeScript JSX | 65 | 4 | 9 | 78 |
| [app/boss-mod/components/agent-control/TaskQueue.tsx](/app/boss-mod/components/agent-control/TaskQueue.tsx) | TypeScript JSX | 34 | 2 | 4 | 40 |
| [app/boss-mod/components/agent-control/UserStats.tsx](/app/boss-mod/components/agent-control/UserStats.tsx) | TypeScript JSX | 85 | 5 | 11 | 101 |
| [app/boss-mod/components/output/FileTree.tsx](/app/boss-mod/components/output/FileTree.tsx) | TypeScript JSX | -5 | 0 | 0 | -5 |
| [app/boss-mod/components/output/OutputFilesPanel.tsx](/app/boss-mod/components/output/OutputFilesPanel.tsx) | TypeScript JSX | 19 | 2 | 1 | 22 |
| [app/boss-mod/components/workbench/index.tsx](/app/boss-mod/components/workbench/index.tsx) | TypeScript JSX | 310 | 33 | 43 | 386 |
| [app/boss-mod/components/workspace/ActionsView.tsx](/app/boss-mod/components/workspace/ActionsView.tsx) | TypeScript JSX | -8 | 0 | 0 | -8 |
| [app/boss-mod/components/workspace/ExecutionControl.tsx](/app/boss-mod/components/workspace/ExecutionControl.tsx) | TypeScript JSX | -104 | -11 | -17 | -132 |
| [app/boss-mod/components/workspace/MemoryView.tsx](/app/boss-mod/components/workspace/MemoryView.tsx) | TypeScript JSX | -19 | 1 | 1 | -17 |
| [app/boss-mod/components/workspace/PlanningView.tsx](/app/boss-mod/components/workspace/PlanningView.tsx) | TypeScript JSX | 380 | 38 | 57 | 475 |
| [app/boss-mod/components/workspace/index.tsx](/app/boss-mod/components/workspace/index.tsx) | TypeScript JSX | -26 | -3 | -4 | -33 |
| [app/boss-mod/contexts/workspace.tsx](/app/boss-mod/contexts/workspace.tsx) | TypeScript JSX | 50 | 2 | 10 | 62 |
| [app/boss-mod/layout.tsx](/app/boss-mod/layout.tsx) | TypeScript JSX | 3 | 0 | 0 | 3 |
| [app/boss-mod/readme.md](/app/boss-mod/readme.md) | Markdown | 107 | 0 | 28 | 135 |
| [app/boss-mod/services/actions/index.ts](/app/boss-mod/services/actions/index.ts) | TypeScript | 0 | 0 | 1 | 1 |
| [app/boss-mod/services/execution/agent.ts](/app/boss-mod/services/execution/agent.ts) | TypeScript | 262 | 22 | 28 | 312 |
| [app/boss-mod/services/execution/cache.ts](/app/boss-mod/services/execution/cache.ts) | TypeScript | 37 | 5 | 9 | 51 |
| [app/boss-mod/services/execution/index.ts](/app/boss-mod/services/execution/index.ts) | TypeScript | -22 | -5 | -5 | -32 |
| [app/boss-mod/services/execution/parser.ts](/app/boss-mod/services/execution/parser.ts) | TypeScript | 173 | 9 | 25 | 207 |
| [app/boss-mod/services/execution/prompts.ts](/app/boss-mod/services/execution/prompts.ts) | TypeScript | 78 | 0 | 11 | 89 |
| [app/boss-mod/services/execution/scheduler.ts](/app/boss-mod/services/execution/scheduler.ts) | TypeScript | 5 | 0 | 1 | 6 |
| [app/boss-mod/services/execution/tool-executor.ts](/app/boss-mod/services/execution/tool-executor.ts) | TypeScript | 14 | 0 | 1 | 15 |
| [app/boss-mod/services/execution/types.ts](/app/boss-mod/services/execution/types.ts) | TypeScript | -5 | 1 | -3 | -7 |
| [app/boss-mod/services/llm/service.ts](/app/boss-mod/services/llm/service.ts) | TypeScript | -64 | 0 | -10 | -74 |
| [app/boss-mod/services/llm/types.ts](/app/boss-mod/services/llm/types.ts) | TypeScript | -47 | 0 | -5 | -52 |
| [app/boss-mod/services/memory/index.ts](/app/boss-mod/services/memory/index.ts) | TypeScript | 62 | 3 | 2 | 67 |
| [app/boss-mod/services/memory/types.ts](/app/boss-mod/services/memory/types.ts) | TypeScript | -46 | 0 | -1 | -47 |
| [app/boss-mod/services/planning/__tests__/planning.test.ts](/app/boss-mod/services/planning/__tests__/planning.test.ts) | TypeScript | -174 | -4 | -20 | -198 |
| [app/boss-mod/services/planning/errors.ts](/app/boss-mod/services/planning/errors.ts) | TypeScript | 6 | 0 | 1 | 7 |
| [app/boss-mod/services/planning/index.ts](/app/boss-mod/services/planning/index.ts) | TypeScript | 304 | 37 | 55 | 396 |
| [app/boss-mod/services/planning/llm.ts](/app/boss-mod/services/planning/llm.ts) | TypeScript | 85 | -1 | 9 | 93 |
| [app/boss-mod/services/planning/parser.ts](/app/boss-mod/services/planning/parser.ts) | TypeScript | 81 | 7 | 12 | 100 |
| [app/boss-mod/services/planning/reflection.ts](/app/boss-mod/services/planning/reflection.ts) | TypeScript | 32 | 0 | 3 | 35 |
| [app/boss-mod/services/planning/types.ts](/app/boss-mod/services/planning/types.ts) | TypeScript | -39 | 0 | -4 | -43 |
| [app/boss-mod/services/planning/validator.ts](/app/boss-mod/services/planning/validator.ts) | TypeScript | 2 | 0 | 1 | 3 |
| [app/boss-mod/services/storage/indexed-db.ts](/app/boss-mod/services/storage/indexed-db.ts) | TypeScript | 125 | 5 | 30 | 160 |
| [app/boss-mod/services/storage/types.ts](/app/boss-mod/services/storage/types.ts) | TypeScript | 20 | 4 | 6 | 30 |
| [app/boss-mod/services/tasks/manager-types.ts](/app/boss-mod/services/tasks/manager-types.ts) | TypeScript | 16 | 4 | 4 | 24 |
| [app/boss-mod/services/tasks/manager.ts](/app/boss-mod/services/tasks/manager.ts) | TypeScript | 84 | 16 | 23 | 123 |
| [app/boss-mod/services/tasks/queue-types.ts](/app/boss-mod/services/tasks/queue-types.ts) | TypeScript | 28 | 5 | 7 | 40 |
| [app/boss-mod/services/tasks/queue.ts](/app/boss-mod/services/tasks/queue.ts) | TypeScript | 76 | 5 | 7 | 88 |
| [app/boss-mod/services/tasks/sequenceDiagram.drawio](/app/boss-mod/services/tasks/sequenceDiagram.drawio) | Draw.io | 13 | 0 | 0 | 13 |
| [app/boss-mod/services/tasks/types.ts](/app/boss-mod/services/tasks/types.ts) | TypeScript | -8 | 0 | 1 | -7 |
| [app/boss-mod/services/tools/implementations/file.ts](/app/boss-mod/services/tools/implementations/file.ts) | TypeScript | -10 | 0 | 1 | -9 |
| [app/boss-mod/services/tools/implementations/weather.ts](/app/boss-mod/services/tools/implementations/weather.ts) | TypeScript | 222 | 13 | 15 | 250 |
| [app/boss-mod/services/tools/index.ts](/app/boss-mod/services/tools/index.ts) | TypeScript | 1 | 0 | 1 | 2 |
| [app/boss-mod/services/tools/registry.ts](/app/boss-mod/services/tools/registry.ts) | TypeScript | 14 | 1 | 1 | 16 |
| [app/boss-mod/services/tools/types.ts](/app/boss-mod/services/tools/types.ts) | TypeScript | 4 | 0 | 1 | 5 |
| [app/boss-mod/services/workspace/manager.ts](/app/boss-mod/services/workspace/manager.ts) | TypeScript | 152 | 12 | 30 | 194 |
| [app/boss-mod/services/workspace/types.ts](/app/boss-mod/services/workspace/types.ts) | TypeScript | 21 | 3 | 6 | 30 |
| [app/boss-mod/stores/concurrency.ts](/app/boss-mod/stores/concurrency.ts) | TypeScript | 18 | 0 | 3 | 21 |
| [app/boss-mod/types/index.ts](/app/boss-mod/types/index.ts) | TypeScript | 25 | 6 | 2 | 33 |
| [app/boss-mod/utils/common.ts](/app/boss-mod/utils/common.ts) | TypeScript | 39 | 4 | 6 | 49 |
| [app/boss-mod/workbench/page.tsx](/app/boss-mod/workbench/page.tsx) | TypeScript JSX | 4 | 0 | 2 | 6 |
| [app/boss-mod/workbench/template.tsx](/app/boss-mod/workbench/template.tsx) | TypeScript JSX | 12 | 0 | 4 | 16 |

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details