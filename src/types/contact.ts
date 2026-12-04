export const CONTACT_EMAIL = 'info@openradar3d.com';

export type BugCategoryId = '3d-scene' | 'traffic-data' | 'ui-controls' | 'performance' | 'other';

export const BUG_CATEGORIES: Array<{ id: BugCategoryId; label: string }> = [
  { id: '3d-scene', label: 'Escenario 3D, pistas o edificios' },
  { id: 'traffic-data', label: 'Tráfico aéreo, aviones o rutas' },
  { id: 'ui-controls', label: 'Interfaz, controles o cámara' },
  { id: 'performance', label: 'Rendimiento, WebGL o carga' },
  { id: 'other', label: 'Otro error o incidencia' },
];

export interface BugReportPayload {
  category: string;
  summary: string;
  description: string;
  replyEmail?: string;
  context?: string;
  sourceForm?: 'bug-modal' | 'contact-page';
  website?: string;
}

export interface BugReportResponse {
  ok: boolean;
  delivered: boolean;
  recipient: string;
  message: string;
}
