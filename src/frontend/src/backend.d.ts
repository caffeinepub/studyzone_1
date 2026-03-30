import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Note {
    title: string;
    content: string;
}
export interface T {
    text: string;
    completed: boolean;
}
export interface StudySession {
    sessionLabel?: string;
    distractionCount: bigint;
    durationMinutes: bigint;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addChecklistItem(text: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteChecklistItem(text: string): Promise<void>;
    deleteNote(title: string): Promise<void>;
    getAllChecklistItems(): Promise<Array<T>>;
    getAllNotes(): Promise<Array<Note>>;
    getAllStudySessions(): Promise<Array<StudySession>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getStudyStats(): Promise<{
        averageDistractions: number;
        totalSessions: bigint;
        totalMinutes: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordStudySession(durationMinutes: bigint, distractionCount: bigint, sessionLabel: string | null): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveNote(title: string, content: string): Promise<void>;
    toggleChecklistItem(text: string): Promise<void>;
}
