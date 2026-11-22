export type DomainTier = "factcheck" | "government" | "news" | "graylist" | "other";

export type RiskLevel = "rendah" | "sedang" | "tinggi";
export type RiskTone = "low" | "medium" | "high";

export interface RiskData {
  level: RiskLevel | string;
  score: number;
  reasons: string[];
}

export interface SourceData {
  url: string;
  category: DomainTier | string;
  domain: string;
  relevanceScore: number;
  title: string;
  snippet: string;
}

export interface ResultData {
  id?: string;
  inputType?: "url" | "text" | string;
  remainingLimit?: number;
  checkedAt?: string;
  originalInput?: string;
  claim: string;
  risk: RiskData;
  sources: SourceData[];
  tips: string[];
}

export interface HistoryEntry {
  text: string;
  checkedAt: string;
  result?: ResultData;
}

export interface DomainPrecheck {
  domain: string;
  tier: DomainTier;
  isTrusted: boolean;
  label: string;
  weight: number;
}

export interface OCRController {
  scanImage: (file: File) => Promise<string | null>;
  isScanning: boolean;
  scanError: string;
  progress: number;
  statusText: string;
  previewUrl: string | null;
  fileName: string | null;
  clearPreview: () => void;
}
