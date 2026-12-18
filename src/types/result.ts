export type RiskData = {
    level: "rendah" | "sedang" | "tinggi";
    score: number;
    reasons: string[];
};

export type SourceData = {
    url: string;
    category: string;
    domain: string;
    relevanceScore: number;
    title: string;
    snippet: string;
};

export type ResultData = {
    claim: string;
    risk: RiskData;
    sources: SourceData[];
    tips: string[];
};
