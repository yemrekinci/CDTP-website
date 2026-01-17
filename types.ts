
export interface DeviceData {
  status: string;
  gForce: number;
  bpm: number;
  timestamp: number;
}

export interface LocationData {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
}

export enum SafetyStatus {
  SAFE = "GUVENLI",
  FALL = "DUSME TESPIT!",
  EMERGENCY = "YARDIM CAGRISI!"
}

export const STATUS_MAP: Record<string, { label: string; color: string; bgColor: string }> = {
  "GUVENLI": { label: "GÜVENLİ", color: "text-emerald-600", bgColor: "bg-emerald-50" },
  "DUSME TESPIT!": { label: "DÜŞME TESPİTİ!", color: "text-amber-600", bgColor: "bg-amber-50" },
  "YARDIM CAGRISI!": { label: "ACİL YARDIM!", color: "text-rose-600", bgColor: "bg-rose-50" }
};
