import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Check,
  Circle,
  ListTodo,
  Plus,
  Trash2,
  X,
} from "lucide-react";

type Filter = "all" | "active" | "completed";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

const initialTodos: Todo[] = [
  { id: "1", title: "规划今天最重要的一件事", completed: false },
  { id: "2", title: "整理项目待办", completed: true },
  { id: "3", title: "留 15 分钟复盘", completed: false },
];

const todosStorageKey = "todo-list:todos";

const filters: Array<{ label: string; value: Filter }> = [
  { label: "全部", value: "all" },
  { label: "进行中", value: "active" },
  { label: "已完成", value: "completed" },
];

const isTodoArray = (value: unknown): value is Todo[] => {
  return (
    Array.isArray(value) &&
    value.every(
      (todo) =>
        typeof todo === "object" &&
        todo !== null &&
        typeof (todo as Todo).id === "string" &&
        typeof (todo as Todo).title === "string" &&
        typeof (todo as Todo).completed === "boolean",
    )
  );
};

const loadTodos = () => {
  try {
    const savedTodos = localStorage.getItem(todosStorageKey);

    if (!savedTodos) {
      return initialTodos;
    }

    const parsedTodos: unknown = JSON.parse(savedTodos);
    return isTodoArray(parsedTodos) ? parsedTodos : initialTodos;
  } catch {
    return initialTodos;
  }
};

function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos);
  const [newTodo, setNewTodo] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    localStorage.setItem(todosStorageKey, JSON.stringify(todos));
  }, [todos]);

  const visibleTodos = useMemo(() => {
    if (filter === "active") {
      return todos.filter((todo) => !todo.completed);
    }

    if (filter === "completed") {
      return todos.filter((todo) => todo.completed);
    }

    return todos;
  }, [filter, todos]);

  const remainingCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - remainingCount;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = newTodo.trim();
    if (!title) {
      return;
    }

    setTodos((currentTodos) => [
      {
        id: crypto.randomUUID(),
        title,
        completed: false,
      },
      ...currentTodos,
    ]);
    setNewTodo("");
  };

  const toggleTodo = (id: string) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  const removeTodo = (id: string) => {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
  };

  const clearCompleted = () => {
    setTodos((currentTodos) =>
      currentTodos.filter((todo) => !todo.completed),
    );
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-5 py-8 sm:px-8 sm:py-12">
        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-slate-950 text-white shadow-sm">
              <ListTodo size={23} strokeWidth={2.2} />
            </div>
            <h1 className="text-3xl font-semibold tracking-normal sm:text-4xl">
              Todo List
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              轻量记录，清爽完成。
            </p>
          </div>

          <div className="hidden rounded-lg border border-slate-200 bg-white px-4 py-3 text-right shadow-sm sm:block">
            <p className="text-2xl font-semibold">{remainingCount}</p>
            <p className="text-xs text-slate-500">项待完成</p>
          </div>
        </header>

        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label className="sr-only" htmlFor="todo-input">
              新建待办
            </label>
            <input
              id="todo-input"
              value={newTodo}
              onChange={(event) => setNewTodo(event.target.value)}
              placeholder="写下一个新任务..."
              className="min-h-12 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 text-base outline-none transition focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-100"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200"
            >
              <Plus size={18} />
              添加
            </button>
          </form>

          <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid grid-cols-3 rounded-lg bg-slate-100 p-1">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`h-9 rounded-md px-3 text-sm font-medium transition ${
                    filter === item.value
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 text-sm text-slate-500 sm:justify-end">
              <span>{completedCount} 项已完成</span>
              <button
                type="button"
                onClick={clearCompleted}
                disabled={completedCount === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X size={16} />
                清除
              </button>
            </div>
          </div>
        </section>

        <section className="mt-5 flex-1">
          {visibleTodos.length > 0 ? (
            <ul className="space-y-3">
              {visibleTodos.map((todo) => (
                <li
                  key={todo.id}
                  className="group flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-slate-300"
                >
                  <button
                    type="button"
                    onClick={() => toggleTodo(todo.id)}
                    aria-label={todo.completed ? "标记为未完成" : "标记为完成"}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                      todo.completed
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                    }`}
                  >
                    {todo.completed ? <Check size={18} /> : <Circle size={18} />}
                  </button>

                  <span
                    className={`min-w-0 flex-1 break-words text-base leading-6 ${
                      todo.completed
                        ? "text-slate-400 line-through"
                        : "text-slate-800"
                    }`}
                  >
                    {todo.title}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeTodo(todo.id)}
                    aria-label="删除待办"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-52 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-6 text-center">
              <ListTodo className="mb-3 text-slate-300" size={36} />
              <p className="text-base font-medium text-slate-700">
                暂时没有匹配的待办
              </p>
              <p className="mt-1 text-sm text-slate-400">
                换个筛选条件，或者添加一个新任务。
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default App;
