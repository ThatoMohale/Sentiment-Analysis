
declare const Papa: any; // From CDN

export const parseFile = (file: File): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        if (file.type === 'text/csv') {
          resolve(parseCSV(content));
        } else if (file.type === 'application/json') {
          resolve(parseJSON(content));
        } else if (file.type === 'text/plain') {
          resolve(parseTXT(content));
        } else {
          reject(new Error(`Unsupported file type: ${file.type}`));
        }
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };

    reader.readAsText(file);
  });
};

const parseCSV = (content: string): string[] => {
  const result = Papa.parse(content, { header: true, skipEmptyLines: true });
  if (result.errors.length > 0) {
    console.warn('CSV parsing errors:', result.errors);
  }

  const data: { [key: string]: string }[] = result.data;
  if (data.length === 0) return [];
  
  // Try to find the most likely text column
  const headers = Object.keys(data[0]);
  const textCol = headers.find(h => h.toLowerCase().includes('text') || h.toLowerCase().includes('review') || h.toLowerCase().includes('comment')) || headers[0];
  
  return data.map(row => row[textCol]).filter(text => text && text.trim() !== '');
};

const parseJSON = (content: string): string[] => {
  const data = JSON.parse(content);
  if (!Array.isArray(data)) {
    throw new Error('JSON file must contain an array.');
  }
  if (data.length === 0) return [];

  if (typeof data[0] === 'string') {
    return data;
  }
  
  if (typeof data[0] === 'object') {
    const keys = Object.keys(data[0]);
    const textKey = keys.find(k => k.toLowerCase().includes('text') || k.toLowerCase().includes('review') || k.toLowerCase().includes('comment')) || keys[0];
    return data.map(item => item[textKey]).filter(text => typeof text === 'string' && text.trim() !== '');
  }
  
  return [];
};

const parseTXT = (content: string): string[] => {
  return content.split('\n').map(line => line.trim()).filter(line => line !== '');
};
