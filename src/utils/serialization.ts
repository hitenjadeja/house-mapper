import type { ProjectData } from '../types';

const STORAGE_KEY = 'house-mapper-project';
const SCHEMA_VERSION = '1.0.0';

export function saveToLocalStorage(data: ProjectData): void {
  try {
    const json = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, json);
  } catch (e) {
    console.error('Failed to save project:', e);
  }
}

export function loadFromLocalStorage(): ProjectData | null {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return null;
    const data = JSON.parse(json) as ProjectData;
    if (data.metadata?.version !== SCHEMA_VERSION) {
      console.warn('Schema version mismatch, data may need migration');
    }
    return data;
  } catch (e) {
    console.error('Failed to load project:', e);
    return null;
  }
}

export function exportToFile(data: ProjectData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.metadata.name || 'house-project'}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function getSchemaVersion(): string {
  return SCHEMA_VERSION;
}
