import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckSquare, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddChecklistItem,
  useDeleteChecklistItem,
  useGetChecklist,
  useToggleChecklistItem,
} from "../hooks/useQueries";

export default function Checklist() {
  const [newTask, setNewTask] = useState("");
  const { data: items = [], isLoading } = useGetChecklist();
  const addItem = useAddChecklistItem();
  const toggleItem = useToggleChecklistItem();
  const deleteItem = useDeleteChecklistItem();

  const handleAdd = async () => {
    const text = newTask.trim();
    if (!text) return;
    try {
      await addItem.mutateAsync(text);
      setNewTask("");
    } catch {
      toast.error("Failed to add task");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAdd();
  };

  return (
    <div className="flex flex-col h-full" style={{ minHeight: 320 }}>
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 pt-4 pb-3"
        style={{ borderBottom: "1px solid oklch(0.22 0.06 192)" }}
      >
        <CheckSquare
          className="w-4 h-4"
          style={{ color: "oklch(0.82 0.16 192)" }}
        />
        <h2
          className="font-display font-bold"
          style={{
            fontSize: "1.1rem",
            color: "oklch(0.97 0.01 240)",
            letterSpacing: "-0.01em",
          }}
        >
          Today's Checklist
        </h2>
        <span
          className="ml-auto text-xs px-2 py-0.5 rounded-full font-semibold"
          style={{
            background: "oklch(0.82 0.16 192 / 0.15)",
            color: "oklch(0.82 0.16 192)",
            border: "1px solid oklch(0.82 0.16 192 / 0.3)",
          }}
        >
          {items.filter((i) => i.completed).length}/{items.length}
        </span>
      </div>

      {/* Add task */}
      <div
        className="flex gap-2 px-4 py-3"
        style={{ borderBottom: "1px solid oklch(0.22 0.06 192)" }}
      >
        <Input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a task..."
          data-ocid="todo.input"
          className="flex-1 h-8 text-sm bg-card border-border text-foreground placeholder:text-muted-foreground"
        />
        <Button
          size="sm"
          onClick={handleAdd}
          disabled={addItem.isPending || !newTask.trim()}
          data-ocid="todo.add_button"
          className="h-8 px-3 btn-teal-glow"
          style={{
            background: "oklch(0.82 0.16 192)",
            color: "oklch(0.08 0.02 240)",
          }}
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Task list */}
      <ScrollArea className="flex-1 px-4 py-2" style={{ maxHeight: 220 }}>
        {isLoading ? (
          <div
            className="flex flex-col gap-2 py-1"
            data-ocid="todo.loading_state"
          >
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-9 w-full rounded-lg" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-8 gap-2"
            data-ocid="todo.empty_state"
          >
            <CheckSquare className="w-8 h-8 text-muted-foreground opacity-30" />
            <p className="text-xs text-muted-foreground">
              No tasks yet. Add one above!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1 py-1">
            {items.map((item, idx) => (
              <div
                key={item.text}
                className="flex items-center gap-3 px-3 py-3 rounded-lg group transition-all"
                style={{
                  background: item.completed
                    ? "oklch(0.80 0.15 160 / 0.05)"
                    : "oklch(0.97 0.01 240 / 0.03)",
                  borderLeft: item.completed
                    ? "2px solid oklch(0.80 0.15 160 / 0.7)"
                    : "2px solid transparent",
                  minHeight: "44px",
                }}
                data-ocid={`todo.item.${idx + 1}`}
              >
                <Checkbox
                  checked={item.completed}
                  onCheckedChange={() => toggleItem.mutate(item.text)}
                  data-ocid={`todo.checkbox.${idx + 1}`}
                  className="border-border flex-shrink-0"
                  style={
                    item.completed
                      ? {
                          background: "oklch(0.80 0.15 160)",
                          borderColor: "oklch(0.80 0.15 160)",
                        }
                      : {}
                  }
                />
                <span
                  className={`flex-1 text-sm transition-all ${
                    item.completed ? "line-through" : "text-foreground"
                  }`}
                  style={{
                    color: item.completed
                      ? "oklch(0.52 0.04 240)"
                      : "oklch(0.97 0.01 240)",
                  }}
                >
                  {item.text}
                </span>
                <button
                  type="button"
                  onClick={() => deleteItem.mutate(item.text)}
                  data-ocid={`todo.delete_button.${idx + 1}`}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-destructive/20"
                >
                  <Trash2
                    className="w-3 h-3"
                    style={{ color: "oklch(0.63 0.23 25)" }}
                  />
                </button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
