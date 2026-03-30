export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  linkedNotes: string[];
  backlinks: string[];
  pinned?: boolean;
  customOrder?: number;
}

export interface NoteExport {
  version: string;
  exportedAt: number;
  notes: Note[];
}

export type SortOrder = 'dateCreated' | 'dateModified' | 'title' | 'custom'
