# Details

Date : 2024-12-12 23:36:54

Directory d:\\codes\\ChatGPT-Next-Web\\app\\boss-mod

Total : 57 files,  7888 codes, 501 comments, 1194 blanks, all 9583 lines

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [app/boss-mod/components/agent-control/AgentControlPanel.tsx](/app/boss-mod/components/agent-control/AgentControlPanel.tsx) | TypeScript JSX | 236 | 21 | 38 | 295 |
| [app/boss-mod/components/agent-control/ModelSelector.tsx](/app/boss-mod/components/agent-control/ModelSelector.tsx) | TypeScript JSX | 92 | 1 | 8 | 101 |
| [app/boss-mod/components/agent-control/SystemStatus.tsx](/app/boss-mod/components/agent-control/SystemStatus.tsx) | TypeScript JSX | 90 | 4 | 12 | 106 |
| [app/boss-mod/components/agent-control/TaskDetailDrawer.tsx](/app/boss-mod/components/agent-control/TaskDetailDrawer.tsx) | TypeScript JSX | 0 | 1 | 1 | 2 |
| [app/boss-mod/components/agent-control/TaskQueue.tsx](/app/boss-mod/components/agent-control/TaskQueue.tsx) | TypeScript JSX | 137 | 3 | 14 | 154 |
| [app/boss-mod/components/agent-control/UserStats.tsx](/app/boss-mod/components/agent-control/UserStats.tsx) | TypeScript JSX | 85 | 5 | 11 | 101 |
| [app/boss-mod/components/output/FilePreview.tsx](/app/boss-mod/components/output/FilePreview.tsx) | TypeScript JSX | 26 | 0 | 7 | 33 |
| [app/boss-mod/components/output/FileTree.tsx](/app/boss-mod/components/output/FileTree.tsx) | TypeScript JSX | 138 | 1 | 17 | 156 |
| [app/boss-mod/components/output/OutputFilesPanel.tsx](/app/boss-mod/components/output/OutputFilesPanel.tsx) | TypeScript JSX | 73 | 9 | 8 | 90 |
| [app/boss-mod/components/workbench/index.tsx](/app/boss-mod/components/workbench/index.tsx) | TypeScript JSX | 310 | 33 | 43 | 386 |
| [app/boss-mod/components/workspace/ActionsView.tsx](/app/boss-mod/components/workspace/ActionsView.tsx) | TypeScript JSX | 427 | 7 | 23 | 457 |
| [app/boss-mod/components/workspace/MemoryView.tsx](/app/boss-mod/components/workspace/MemoryView.tsx) | TypeScript JSX | 231 | 11 | 19 | 261 |
| [app/boss-mod/components/workspace/PlanningView.tsx](/app/boss-mod/components/workspace/PlanningView.tsx) | TypeScript JSX | 705 | 48 | 81 | 834 |
| [app/boss-mod/components/workspace/ToolsView.tsx](/app/boss-mod/components/workspace/ToolsView.tsx) | TypeScript JSX | 109 | 2 | 8 | 119 |
| [app/boss-mod/contexts/workspace.tsx](/app/boss-mod/contexts/workspace.tsx) | TypeScript JSX | 50 | 2 | 10 | 62 |
| [app/boss-mod/layout.tsx](/app/boss-mod/layout.tsx) | TypeScript JSX | 38 | 3 | 8 | 49 |
| [app/boss-mod/page.tsx](/app/boss-mod/page.tsx) | TypeScript JSX | 29 | 0 | 6 | 35 |
| [app/boss-mod/readme.md](/app/boss-mod/readme.md) | Markdown | 463 | 0 | 122 | 585 |
| [app/boss-mod/services/actions/index.ts](/app/boss-mod/services/actions/index.ts) | TypeScript | 27 | 2 | 4 | 33 |
| [app/boss-mod/services/doc.md](/app/boss-mod/services/doc.md) | Markdown | 16 | 0 | 1 | 17 |
| [app/boss-mod/services/execution/agent.ts](/app/boss-mod/services/execution/agent.ts) | TypeScript | 489 | 38 | 63 | 590 |
| [app/boss-mod/services/execution/cache.ts](/app/boss-mod/services/execution/cache.ts) | TypeScript | 37 | 5 | 9 | 51 |
| [app/boss-mod/services/execution/parser.ts](/app/boss-mod/services/execution/parser.ts) | TypeScript | 173 | 9 | 25 | 207 |
| [app/boss-mod/services/execution/prompts.ts](/app/boss-mod/services/execution/prompts.ts) | TypeScript | 116 | 0 | 23 | 139 |
| [app/boss-mod/services/execution/scheduler.ts](/app/boss-mod/services/execution/scheduler.ts) | TypeScript | 186 | 15 | 31 | 232 |
| [app/boss-mod/services/execution/tool-executor.ts](/app/boss-mod/services/execution/tool-executor.ts) | TypeScript | 65 | 6 | 9 | 80 |
| [app/boss-mod/services/execution/types.ts](/app/boss-mod/services/execution/types.ts) | TypeScript | 87 | 2 | 9 | 98 |
| [app/boss-mod/services/memory/index.ts](/app/boss-mod/services/memory/index.ts) | TypeScript | 403 | 37 | 82 | 522 |
| [app/boss-mod/services/memory/types.ts](/app/boss-mod/services/memory/types.ts) | TypeScript | 23 | 3 | 7 | 33 |
| [app/boss-mod/services/planning/errors.ts](/app/boss-mod/services/planning/errors.ts) | TypeScript | 18 | 0 | 2 | 20 |
| [app/boss-mod/services/planning/index.ts](/app/boss-mod/services/planning/index.ts) | TypeScript | 486 | 60 | 95 | 641 |
| [app/boss-mod/services/planning/llm.ts](/app/boss-mod/services/planning/llm.ts) | TypeScript | 221 | 19 | 44 | 284 |
| [app/boss-mod/services/planning/parser.ts](/app/boss-mod/services/planning/parser.ts) | TypeScript | 190 | 12 | 26 | 228 |
| [app/boss-mod/services/planning/prompts.ts](/app/boss-mod/services/planning/prompts.ts) | TypeScript | 34 | 0 | 8 | 42 |
| [app/boss-mod/services/planning/reflection.ts](/app/boss-mod/services/planning/reflection.ts) | TypeScript | 247 | 18 | 44 | 309 |
| [app/boss-mod/services/planning/types.ts](/app/boss-mod/services/planning/types.ts) | TypeScript | 16 | 0 | 3 | 19 |
| [app/boss-mod/services/planning/validator.ts](/app/boss-mod/services/planning/validator.ts) | TypeScript | 126 | 7 | 23 | 156 |
| [app/boss-mod/services/storage/indexed-db.ts](/app/boss-mod/services/storage/indexed-db.ts) | TypeScript | 125 | 5 | 30 | 160 |
| [app/boss-mod/services/storage/types.ts](/app/boss-mod/services/storage/types.ts) | TypeScript | 20 | 4 | 6 | 30 |
| [app/boss-mod/services/tasks/manager-types.ts](/app/boss-mod/services/tasks/manager-types.ts) | TypeScript | 16 | 4 | 4 | 24 |
| [app/boss-mod/services/tasks/manager.ts](/app/boss-mod/services/tasks/manager.ts) | TypeScript | 134 | 23 | 34 | 191 |
| [app/boss-mod/services/tasks/queue-types.ts](/app/boss-mod/services/tasks/queue-types.ts) | TypeScript | 28 | 5 | 7 | 40 |
| [app/boss-mod/services/tasks/queue.ts](/app/boss-mod/services/tasks/queue.ts) | TypeScript | 176 | 19 | 28 | 223 |
| [app/boss-mod/services/tasks/sequenceDiagram.drawio](/app/boss-mod/services/tasks/sequenceDiagram.drawio) | Draw.io | 13 | 0 | 0 | 13 |
| [app/boss-mod/services/tasks/types.ts](/app/boss-mod/services/tasks/types.ts) | TypeScript | 21 | 0 | 4 | 25 |
| [app/boss-mod/services/tools/implementations/file.ts](/app/boss-mod/services/tools/implementations/file.ts) | TypeScript | 342 | 13 | 21 | 376 |
| [app/boss-mod/services/tools/implementations/weather.ts](/app/boss-mod/services/tools/implementations/weather.ts) | TypeScript | 222 | 13 | 15 | 250 |
| [app/boss-mod/services/tools/index.ts](/app/boss-mod/services/tools/index.ts) | TypeScript | 36 | 0 | 10 | 46 |
| [app/boss-mod/services/tools/registry.ts](/app/boss-mod/services/tools/registry.ts) | TypeScript | 102 | 6 | 20 | 128 |
| [app/boss-mod/services/tools/types.ts](/app/boss-mod/services/tools/types.ts) | TypeScript | 59 | 0 | 6 | 65 |
| [app/boss-mod/services/workspace/manager.ts](/app/boss-mod/services/workspace/manager.ts) | TypeScript | 152 | 12 | 30 | 194 |
| [app/boss-mod/services/workspace/types.ts](/app/boss-mod/services/workspace/types.ts) | TypeScript | 21 | 3 | 6 | 30 |
| [app/boss-mod/stores/concurrency.ts](/app/boss-mod/stores/concurrency.ts) | TypeScript | 18 | 0 | 3 | 21 |
| [app/boss-mod/types/index.ts](/app/boss-mod/types/index.ts) | TypeScript | 149 | 6 | 14 | 169 |
| [app/boss-mod/utils/common.ts](/app/boss-mod/utils/common.ts) | TypeScript | 39 | 4 | 6 | 49 |
| [app/boss-mod/workbench/page.tsx](/app/boss-mod/workbench/page.tsx) | TypeScript JSX | 4 | 0 | 2 | 6 |
| [app/boss-mod/workbench/template.tsx](/app/boss-mod/workbench/template.tsx) | TypeScript JSX | 12 | 0 | 4 | 16 |

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)