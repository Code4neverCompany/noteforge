export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  linkedNotes: string[];
  backlinks: string[];
}

export interface NoteExport {
  version: string;
  exportedAt: number;
  notes: Note[];
}
