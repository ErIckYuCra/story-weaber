export type Theme = {
  id: string;
  name: string;
  color: string;
  description: string | null;
  resolution: string | null;
  boardX: number;
  boardY: number;
  boardZ: number;
  aphorisms: { id: string; content: string }[];
  relationshipsA: { id: string; label: string; themeB: { id: string; name: string } }[];
  relationshipsB: { id: string; label: string; themeA: { id: string; name: string } }[];
  notes: { note: { id: string; content: string } }[];
};
