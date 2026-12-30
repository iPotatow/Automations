export type Plugin = {
    generation?: string;
    part?:number;
    id: string;
    name: string;
    description: string;
    developer: string;
    icon: string;
    categories: string[];
    translationStatus: string;
    availability: string;
    detailPreview?: string;
    detailPreviewLanguage?: 'zh' | 'en';
    summaryOriginal?: string;
    longDescription?: string;
    longDescriptionOriginal?: string;
    officialUrl?: string;
    checkedAt?: string;
    contentStatus?: string;
    memberships?: {
        section: string;
        ordinal: number;
    }[];
    sourceHash?: string;
    translationHash?: string;
    information?: {
        label: string;
        value: string;
        links: string[];
    }[];
};
