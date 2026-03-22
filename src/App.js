import React, { useState, useEffect } from "react";
import {
  Plus,
  Clock,
  Calendar,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Trash2,
  AlertCircle,
  Zap,
} from "lucide-react";

export default function App() {
  // 自动加载 Tailwind CSS 样式
  useEffect(() => {
    if (!document.getElementById("tailwind-script")) {
      const script = document.createElement("script");
      script.id = "tailwind-script";
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("flowtodo_tasks");
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    localStorage.setItem("flowtodo_tasks", JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const newTask = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      completed: false,
      ddl: "",
      estimate: "",
      bufferEnabled: true,
      createdAt: new Date().toISOString(),
    };
    setTasks([newTask, ...tasks]);
    setInputValue("");
  };

  const toggleComplete = (id) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const updateTask = (id, updates) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getLatestStartTime = (ddl, estimate, useBuffer) => {
    if (!ddl || !estimate) return null;
    const ddlDate = new Date(ddl);
    const actualEstimateMinutes = useBuffer
      ? Math.ceil(Number(estimate) * 1.3)
      : Number(estimate);
    return new Date(ddlDate.getTime() - actualEstimateMinutes * 60000);
  };

  const getTaskStatus = (task) => {
    if (task.completed)
      return {
        color: "text-gray-400",
        bg: "bg-gray-50",
        border: "border-gray-200",
        text: "已完成",
      };
    if (!task.ddl || !task.estimate)
      return {
        color: "text-gray-600",
        bg: "bg-white",
        border: "border-gray-200",
        text: "待规划",
      };
    const now = new Date();
    const latestStart = getLatestStartTime(
      task.ddl,
      task.estimate,
      task.bufferEnabled
    );
    const timeUntilStart = latestStart.getTime() - now.getTime();
    const ddlDate = new Date(task.ddl);
    if (now > ddlDate)
      return {
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-300",
        text: "已逾期",
      };
    if (timeUntilStart < 0)
      return {
        color: "text-orange-600",
        bg: "bg-orange-50",
        border: "border-orange-400",
        text: "🚨 必须马上开始！",
      };
    if (timeUntilStart < 2 * 60 * 60 * 1000)
      return {
        color: "text-yellow-600",
        bg: "bg-yellow-50",
        border: "border-yellow-300",
        text: "⚡ 准备热身",
      };
    return {
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      text: "☕ 还有时间浪",
    };
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("zh-CN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-gray-800 font-sans p-4 md:p-8 flex justify-center">
      <div className="w-full max-w-md">
        <div className="mb-8 mt-4">
          <h1 className="text-3xl font-bold flex items-center gap-2 text-indigo-900">
            <Zap className="text-indigo-500 fill-indigo-500" />
            FlowTodo
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            给P人的随性待办，绝不逼你现在做。
          </p>
        </div>

        <form onSubmit={handleAddTask} className="mb-6 relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="脑子里闪过什么任务？先记下来..."
            className="w-full pl-5 pr-14 py-4 rounded-2xl border-none shadow-sm text-base focus:ring-2 focus:ring-indigo-300 focus:outline-none transition-shadow"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-300 text-white rounded-xl flex items-center justify-center transition-colors"
          >
            <Plus size={20} strokeWidth={3} />
          </button>
        </form>

        <div className="space-y-4">
          {tasks.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p>太棒了，目前大脑空空如也！</p>
            </div>
          )}
          {activeTasks.map((task) => {
            const status = getTaskStatus(task);
            const isExpanded = expandedId === task.id;
            const latestStart = getLatestStartTime(
              task.ddl,
              task.estimate,
              task.bufferEnabled
            );
            return (
              <div
                key={task.id}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden shadow-sm hover:shadow-md ${status.bg} ${status.border}`}
              >
                <div
                  className="p-4 flex items-center gap-3 cursor-pointer"
                  onClick={() => toggleExpand(task.id)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleComplete(task.id);
                    }}
                    className="flex-shrink-0 text-gray-400 hover:text-indigo-500 transition-colors"
                  >
                    <Circle size={24} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">
                      {task.text}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white bg-opacity-50 ${status.color}`}
                      >
                        {status.text}
                      </span>
                      {task.ddl && task.estimate && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={12} /> 最晚开始:{" "}
                          {formatDate(latestStart)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button className="flex-shrink-0 text-gray-400">
                    {isExpanded ? (
                      <ChevronUp size={20} />
                    ) : (
                      <ChevronDown size={20} />
                    )}
                  </button>
                </div>
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-black border-opacity-5 bg-white bg-opacity-40">
                    <div className="space-y-4 mt-2">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                          <Calendar size={14} /> 截至时间 (DDL)
                        </label>
                        <input
                          type="datetime-local"
                          value={task.ddl}
                          onChange={(e) =>
                            updateTask(task.id, { ddl: e.target.value })
                          }
                          className="w-full text-sm p-2 rounded-lg border border-gray-200 focus:ring-1 focus:ring-indigo-400 focus:outline-none bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                          <Clock size={14} /> 预计需要多久 (分钟)
                        </label>
                        <input
                          type="number"
                          placeholder="例如: 60"
                          value={task.estimate}
                          onChange={(e) =>
                            updateTask(task.id, { estimate: e.target.value })
                          }
                          className="w-full text-sm p-2 rounded-lg border border-gray-200 focus:ring-1 focus:ring-indigo-400 focus:outline-none bg-white"
                        />
                      </div>
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-indigo-100">
                        <div className="flex items-center gap-2">
                          <AlertCircle size={16} className="text-indigo-500" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">
                              P人防拖延缓冲 (+30%)
                            </p>
                            <p className="text-xs text-gray-500">
                              偷偷多算一点时间，防止手忙脚乱
                            </p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={task.bufferEnabled}
                            onChange={(e) =>
                              updateTask(task.id, {
                                bufferEnabled: e.target.checked,
                              })
                            }
                          />
                          {/* 这里的超长字符串使用了模板字符串安全包裹，防止被截断报错 */}
                          <div
                            className={`w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500`}
                          ></div>
                        </label>
                      </div>
                      <div className="flex justify-end pt-2">
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="text-sm text-red-500 flex items-center gap-1 hover:text-red-700 px-2 py-1"
                        >
                          <Trash2 size={16} /> 删除任务
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {completedTasks.length > 0 && (
            <div className="mt-8">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 pl-2">
                已完成 ({completedTasks.length})
              </h4>
              <div className="space-y-2 opacity-60">
                {completedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-100 border border-gray-200"
                  >
                    <button
                      onClick={() => toggleComplete(task.id)}
                      className="text-indigo-500"
                    >
                      <CheckCircle2 size={20} />
                    </button>
                    <span className="text-gray-500 line-through text-sm">
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
