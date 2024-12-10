职责分离：
TaskManager：负责任务状态和历史管理
ExecutionAgent：负责具体任务执行
TaskQueue：负责任务调度
MemoryService：负责记忆存储和检索
数据流：
Planning -> TaskManager (添加任务)
TaskQueue -> TaskManager (获取可执行任务)
TaskQueue -> ExecutionAgent (触发执行)
ExecutionAgent -> MemoryService (存储记忆)
ExecutionAgent -> TaskManager (更新状态)
优点：
清晰的职责划分
可扩展的执行机制
完整的状态追踪
灵活的记忆整合
