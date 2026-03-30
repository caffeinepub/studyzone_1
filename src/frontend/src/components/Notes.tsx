import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useDeleteNote, useGetNotes, useSaveNote } from "../hooks/useQueries";

export default function Notes() {
  const [activeNote, setActiveNote] = useState<{
    title: string;
    content: string;
  } | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [isNew, setIsNew] = useState(false);

  const { data: notes = [], isLoading } = useGetNotes();
  const saveNote = useSaveNote();
  const deleteNote = useDeleteNote();

  const handleNew = () => {
    setActiveNote(null);
    setEditTitle("");
    setEditContent("");
    setIsNew(true);
  };

  const handleSelect = (note: { title: string; content: string }) => {
    setActiveNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setIsNew(false);
  };

  const handleSave = async () => {
    if (!editTitle.trim()) {
      toast.error("Please add a title");
      return;
    }
    try {
      await saveNote.mutateAsync({
        title: editTitle.trim(),
        content: editContent,
      });
      setActiveNote({ title: editTitle.trim(), content: editContent });
      setIsNew(false);
      toast.success("Note saved!");
    } catch {
      toast.error("Failed to save note");
    }
  };

  const handleDelete = async (title: string) => {
    try {
      await deleteNote.mutateAsync(title);
      if (activeNote?.title === title) {
        setActiveNote(null);
        setEditTitle("");
        setEditContent("");
        setIsNew(false);
      }
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  };

  const isEditing = isNew || activeNote !== null;

  return (
    <div className="flex flex-col" style={{ minHeight: 320 }}>
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 pt-4 pb-3"
        style={{ borderBottom: "1px solid oklch(0.22 0.06 192)" }}
      >
        <FileText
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
          Quick Notes
        </h2>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleNew}
          data-ocid="notes.primary_button"
          className="ml-auto h-7 px-2 text-xs font-semibold"
          style={{ color: "oklch(0.82 0.16 192)" }}
        >
          <Plus className="w-3 h-3 mr-1" /> New
        </Button>
      </div>

      {/* Editor */}
      {isEditing ? (
        <div
          className="flex flex-col gap-2 px-4 py-3"
          style={{ borderBottom: "1px solid oklch(0.22 0.06 192)" }}
        >
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Note title"
            data-ocid="notes.input"
            className="h-8 text-sm font-semibold bg-card border-border text-foreground placeholder:text-muted-foreground"
          />
          <Textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            placeholder="Write your note..."
            data-ocid="notes.textarea"
            rows={4}
            className="resize-none text-sm bg-card border-border text-foreground placeholder:text-muted-foreground"
          />
          <Button
            size="sm"
            onClick={handleSave}
            disabled={saveNote.isPending}
            data-ocid="notes.save_button"
            className="h-7 text-xs self-end btn-teal-glow"
            style={{
              background: "oklch(0.82 0.16 192)",
              color: "oklch(0.08 0.02 240)",
            }}
          >
            <Save className="w-3 h-3 mr-1" />
            {saveNote.isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      ) : null}

      {/* Notes list */}
      <ScrollArea className="flex-1 px-4 py-2" style={{ maxHeight: 180 }}>
        {isLoading ? (
          <div className="flex flex-col gap-2" data-ocid="notes.loading_state">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        ) : notes.length === 0 && !isEditing ? (
          <div
            className="flex flex-col items-center justify-center py-6 gap-2"
            data-ocid="notes.empty_state"
          >
            <FileText className="w-8 h-8 text-muted-foreground opacity-30" />
            <p className="text-xs text-muted-foreground">No notes yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 py-1">
            {notes.map((note, idx) => (
              <button
                type="button"
                key={note.title}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer group transition-all text-left"
                style={{
                  background:
                    activeNote?.title === note.title
                      ? "oklch(0.82 0.16 192 / 0.08)"
                      : "oklch(0.97 0.01 240 / 0.03)",
                  border:
                    activeNote?.title === note.title
                      ? "1px solid oklch(0.82 0.16 192 / 0.25)"
                      : "1px solid transparent",
                  transform: "translateY(0)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform =
                    "translateY(-1px)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow =
                    "0 4px 12px oklch(0 0 0 / 0.3)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform =
                    "translateY(0)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow =
                    "none";
                }}
                onClick={() => handleSelect(note)}
                data-ocid={`notes.item.${idx + 1}`}
              >
                <FileText
                  className="w-3.5 h-3.5 flex-shrink-0"
                  style={{ color: "oklch(0.82 0.16 192 / 0.7)" }}
                />
                <span
                  className="flex-1 text-sm truncate font-medium"
                  style={{ color: "oklch(0.90 0.02 240)" }}
                >
                  {note.title}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(note.title);
                  }}
                  data-ocid={`notes.delete_button.${idx + 1}`}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-destructive/20"
                >
                  <Trash2
                    className="w-3 h-3"
                    style={{ color: "oklch(0.63 0.23 25)" }}
                  />
                </button>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
