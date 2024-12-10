# Details

Date : 2024-12-06 02:42:41

Directory d:\\codes\\ChatGPT-Next-Web\\app\\boss-mod

Total : 45 files,  5308 codes, 264 comments, 763 blanks, all 6335 lines

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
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

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)