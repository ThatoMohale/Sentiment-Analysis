
import { AnalysisResult } from '../types';

declare const Papa: any; // From CDN

const downloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
};

export const exportToJSON = (results: AnalysisResult[]) => {
    const content = JSON.stringify(results.map(r => ({
        id: r.id,
        text: r.originalText,
        sentiment: r.sentiment,
        confidence: r.confidence,
        keywords: r.keywords,
        explanation: r.explanation,
    })), null, 2);
    downloadFile('sentiment_analysis_results.json', content, 'application/json');
};

export const exportToCSV = (results: AnalysisResult[]) => {
    const dataToExport = results.map(r => ({
        id: r.id,
        text: r.originalText,
        sentiment: r.sentiment,
        confidence: r.confidence,
        keywords: r.keywords.join(', '),
        explanation: r.explanation,
    }));

    const csv = Papa.unparse(dataToExport);
    downloadFile('sentiment_analysis_results.csv', csv, 'text/csv;charset=utf-8;');
};
