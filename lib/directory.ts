export type JournalDirectoryItem = {
  slug: string;
  code: string;
  name: string;
  description: string | null;
  issn: string | null;
  frequency: string | null;
  accessModel: string | null;
  citeScore: string | null;
  impactFactor: string | null;
  accentHex: string;
  subjectArea: string | null;
  editorInChief: string | null;
  indexedIn: string[];
};
