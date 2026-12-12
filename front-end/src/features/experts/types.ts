export type ExpertListItem = {
  id: number;
  name: string | null;
  phone: string;
};

export type ExpertDetail = {
  id: number;
  name: string | null;
  phone: string;
  bio: string | null;
  is_active: boolean;
  service_ids: number[];
};

export type ExpertPayload = {
  bio: string | null;
  is_active: boolean;
};
