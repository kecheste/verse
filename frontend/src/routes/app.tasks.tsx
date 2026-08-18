import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckSquare,
  Square,
  Music,
  Plus,
  Trash2,
  ListTodo,
  Calendar,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/shared/components/page-header";

export const Route = createFileRoute("/app/tasks")({
  head: () => ({
    meta: [
      { title: "Task Manager — Verse" },
      { name: "description", content: "Track lyric rewrites, recording guide checklists, and session to-dos." },
    ],
  }),
  component: TasksPage,
});

const INITIAL_TASKS = [
  {
    id: "t1",
    title: "Rewrite the second verse of Tizita to fit the new rhythm",
    song: "Tizita",
    workspaceId: "6a800fd63d922d8981792557",
    songId: "6a8013020426a74c81ef730c",
    done: false,
    dueDate: "Today"
  },
  {
    id: "t2",
    title: "Record acoustic guide guitar hum memo",
    song: "Midnight Jam",
    workspaceId: "6a800fd63d922d8981792558",
    songId: "6a8013020426a74c81ef730d",
    done: false,
    dueDate: "Tomorrow"
  },
  {
    id: "t3",
    title: "Verify split sheet agreements and lock percentages",
    song: "Tizita",
    workspaceId: "6a800fd63d922d8981792557",
    songId: "6a8013020426a74c81ef730c",
    done: true,
    dueDate: "Completed"
  },
  {
    id: "t4",
    title: "Resolve comments on Chorus harmony variations",
    song: "Lunar Echo",
    workspaceId: "6a800fd63d922d8981792559",
    songId: "6a8013020426a74c81ef730e",
    done: false,
    dueDate: "Next week"
  }
];

function TasksPage() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setTasks([
      ...tasks,
      {
        id: `t-${Date.now()}`,
        title: newTaskTitle,
        song: "Tizita", // default
        workspaceId: "6a800fd63d922d8981792557",
        songId: "6a8013020426a74c81ef730c",
        done: false,
        dueDate: "Today"
      }
    ]);
    setNewTaskTitle("");
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const pendingTasks = tasks.filter((t) => !t.done);
  const completedTasks = tasks.filter((t) => t.done);

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Tasks Board"
        title="Tasks"
        description="Stay on track. View, check off, and assign songwriting to-dos across all active sessions."
      />

      {/* Add Task Input */}
      <form onSubmit={addTask} className="flex gap-2 max-w-xl">
        <Input
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Add a new songwriting task..."
          className="rounded-xl border-border/60 bg-background/50"
        />
        <Button type="submit" className="rounded-xl px-5 gap-1.5 shadow">
          <Plus className="size-4" /> Add Task
        </Button>
      </form>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Left Column: Tasks Lists */}
        <div className="space-y-6">
          {/* Pending Tasks */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <ListTodo className="size-4" /> Active Tasks ({pendingTasks.length})
            </h2>
            <div className="space-y-2">
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="glass-panel p-4 rounded-xl flex items-center justify-between border-border/40 bg-surface/30 hover:bg-surface/50 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                    >
                      <Square className="size-5" />
                    </button>
                    <div>
                      <p className="text-sm font-medium text-foreground">{task.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground/60 mt-1">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Music className="size-3 text-primary" /> {task.song}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3" /> {task.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTask(task.id)}
                    className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              {pendingTasks.length === 0 && (
                <div className="p-8 text-center text-muted-foreground bg-surface/10 rounded-xl border border-dashed border-border/40">
                  No active songwriting tasks. All clear!
                </div>
              )}
            </div>
          </div>

          {/* Completed Tasks */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/60 flex items-center gap-2">
              <CheckSquare className="size-4" /> Completed Tasks ({completedTasks.length})
            </h2>
            <div className="space-y-2 opacity-60">
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="glass-panel p-4 rounded-xl flex items-center justify-between border-border/20 bg-surface/20"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="text-primary focus:outline-none"
                    >
                      <CheckSquare className="size-5" />
                    </button>
                    <div>
                      <p className="text-sm font-medium line-through text-muted-foreground">{task.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground/60 mt-1">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Music className="size-3" /> {task.song}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTask(task.id)}
                    className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Information card */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl bg-surface/20 border-border/50 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Collaborator Tip</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When co-writers resolve comments or accept split sheet recommendations in the songwriting editor canvas, tasks will automatically check off here.
            </p>
            <div className="text-xs font-semibold text-primary flex items-center gap-1.5 mt-2 bg-primary/10 border border-primary/20 px-3 py-2 rounded-xl">
              <Sparkles className="size-3.5 shrink-0" />
              Autosave connected
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
