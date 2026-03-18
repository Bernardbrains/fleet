export interface ICargo {
  id: number;
  description?: string | null;
  weight?: number | null;
  volume?: number | null;
  status?: string | null;
}

export type NewCargo = Omit<ICargo, 'id'> & { id: null };
