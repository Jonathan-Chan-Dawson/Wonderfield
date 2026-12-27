/** Shared lakeside vocabulary. Only the chart owns coordinates and settlement membership. */
export type VillageSite = {
  id: string;
  settlementId: string;
  kind: 'dock' | 'wheel' | 'house' | 'station' | 'observatory' | 'ring' | 'wildlife';
  label: string;
};

/** Positions are integer percentages in the crossing frame, independent of the
 * local terrain. Store only the six or fewer orders, never the army geometry.
 * guard and wing share a budget of 100. The remainder is the relay force. */
export type Front = {
  beacons: readonly { x: number; y: number }[];
  guard: number;
  wing: number;
  priority: 'homes' | 'passage';
};

/** One record per settlement in a world. Keep casts and other transient UI out of saves. */
export type VillageState = {
  version: 1;
  wheel: 'idle' | 'flowing';
  /** Up to 64 unique, recognized observation IDs. */
  observations: readonly string[];
  front?: Front;
  /** Local experiment only. Never drive the map from these draft settings. */
  workshop?: {
    /** Integer flow 1–10 and diverted fraction 0–10 tenths. */
    wheel?: { flow: number; bypass: number };
    /** Plain text, at most 1,200 UTF-16 code units. Never sent to a provider. */
    journal?: string;
  };
};

export type VillagePanelProps = {
  site: Readonly<VillageSite>;
  state: Readonly<VillageState>;
  seed: number;
  loreEnabled: boolean;
  onChange: (next: VillageState) => void;
  /** Fill an editable draft only. Never send a journal or submit a provider request. */
  onDiscover?: (question: string) => void;
  onClose: () => void;
};
