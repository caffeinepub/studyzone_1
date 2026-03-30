import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  T as ChecklistItem,
  Note,
  StudySession,
  UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

export type { ChecklistItem, Note, StudySession, UserProfile };

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
    isError: query.isError,
  };
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveCallerUserProfile({ name });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["currentUserProfile"] }),
  });
}

export function useGetChecklist() {
  const { actor, isFetching } = useActor();
  return useQuery<ChecklistItem[]>({
    queryKey: ["checklist"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllChecklistItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddChecklistItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.addChecklistItem(text);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

export function useToggleChecklistItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.toggleChecklistItem(text);
    },
    onMutate: async (text) => {
      await qc.cancelQueries({ queryKey: ["checklist"] });
      const prev = qc.getQueryData<ChecklistItem[]>(["checklist"]);
      qc.setQueryData<ChecklistItem[]>(["checklist"], (old) =>
        old
          ? old.map((i) =>
              i.text === text ? { ...i, completed: !i.completed } : i,
            )
          : [],
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["checklist"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

export function useDeleteChecklistItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteChecklistItem(text);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
}

export function useGetNotes() {
  const { actor, isFetching } = useActor();
  return useQuery<Note[]>({
    queryKey: ["notes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllNotes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveNote() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      content,
    }: { title: string; content: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveNote(title, content);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notes"] }),
  });
}

export function useDeleteNote() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteNote(title);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notes"] }),
  });
}

export function useRecordStudySession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      durationMinutes,
      distractionCount,
      sessionLabel,
    }: {
      durationMinutes: number;
      distractionCount: number;
      sessionLabel?: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.recordStudySession(
        BigInt(durationMinutes),
        BigInt(distractionCount),
        sessionLabel ?? null,
      );
    },
  });
}
