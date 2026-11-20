export type Timezone = {
  id: string;
  city: string;
  region: string | null;
  name: string;
  abbreviation: string | null;
  offset: number;
  offsetLabel: string;
  label: string;
};
