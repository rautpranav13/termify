export interface PresetPickItem {
  readonly presetId: string;
  readonly label: string;
  readonly iconId: string;
  readonly colorId: string;
  readonly description?: string;
  readonly detail?: string;
  readonly section?: 'favorites' | 'recent' | 'all';
}

export type FavoritePickAction = 'add' | 'remove' | 'moveUp' | 'moveDown';

export interface FavoritePickItem extends PresetPickItem {
  readonly action: FavoritePickAction;
}
