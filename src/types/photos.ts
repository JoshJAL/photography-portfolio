export type Photo = {
  filename: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
};

export type MonthEntry = {
  month: string;
  label: string;
  count: number;
  photos: Photo[];
};

export type YearEntry = {
  year: number;
  months: MonthEntry[];
};

export type PhotoManifest = {
  years: YearEntry[];
};
