export interface Session {
  id: string;
  agentId: string;
  customerId?: string;
  startTime: Date;
  endTime?: Date;
  sources: CaptureSource[];
  consentFlags: ConsentFlags;
  mediaUris: string[];
  status: 'recording' | 'processing' | 'completed' | 'failed';
}

export interface CaptureSource {
  type: 'screen' | 'window' | 'audio-input' | 'audio-output';
  id: string;
  name: string;
  enabled: boolean;
}

export interface ConsentFlags {
  audioRecording: boolean;
  screenCapture: boolean;
  keystrokeLogging: boolean;
  customerConsent: boolean;
}

export interface Event {
  id: string;
  sessionId: string;
  timestamp: Date;
  type: EventType;
  payload: Record<string, any>;
  confidence?: number;
}

export type EventType =
  | 'asr.transcript'
  | 'asr.word'
  | 'ui.click'
  | 'ui.input'
  | 'window.focus'
  | 'app.launch'
  | 'ocr.text'
  | 'user.note'
  | 'privacy.pause'
  | 'privacy.resume';

export interface Report {
  id: string;
  sessionId: string;
  problem: string;
  actions: ReportAction[];
  result: string;
  nextSteps: NextStep[];
  tags: string[];
  timeline: TimelineEntry[];
  redactions: Redaction[];
  editorChanges: EditorChange[];
  exportStatus: ExportStatus[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportAction {
  step: number;
  description: string;
  timestamp: Date;
  rationale?: string;
  confidence: number;
}

export interface NextStep {
  description: string;
  owner: string;
  dueDate?: Date;
  priority: 'low' | 'medium' | 'high';
}

export interface TimelineEntry {
  timestamp: Date;
  type: 'action' | 'speech' | 'system';
  description: string;
  eventId?: string;
}

export interface Redaction {
  type: 'blur' | 'mask' | 'delete';
  target: 'text' | 'image' | 'audio';
  startTime?: Date;
  endTime?: Date;
  coordinates?: { x: number; y: number; width: number; height: number };
  reason: string;
}

export interface EditorChange {
  timestamp: Date;
  userId: string;
  action: 'edit' | 'redact' | 'approve' | 'reject';
  section: 'problem' | 'actions' | 'result' | 'nextSteps';
  oldValue: string;
  newValue: string;
}

export interface ExportStatus {
  target: 'servicenow' | 'jira' | 'zendesk' | 'pdf' | 'docx' | 'markdown';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  externalId?: string;
  error?: string;
  timestamp: Date;
}

export interface IntegrationMapping {
  id: string;
  tenantId: string;
  target: 'servicenow' | 'jira' | 'zendesk';
  fieldMapping: Record<string, string>;
  authConfig: AuthConfig;
  isActive: boolean;
}

export interface AuthConfig {
  type: 'oauth2' | 'api_key' | 'basic';
  credentials: Record<string, string>;
  tokenEndpoint?: string;
  scopes?: string[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'agent' | 'manager' | 'admin' | 'auditor';
  tenantId: string;
  permissions: string[];
  isActive: boolean;
}

export interface Tenant {
  id: string;
  name: string;
  region: 'us' | 'eu';
  retentionPolicy: RetentionPolicy;
  complianceSettings: ComplianceSettings;
  ssoConfig?: SSOConfig;
}

export interface RetentionPolicy {
  mediaRetentionDays: number;
  transcriptRetentionDays: number;
  reportRetentionDays: number;
  auditLogRetentionDays: number;
}

export interface ComplianceSettings {
  enablePIIDetection: boolean;
  enableDLP: boolean;
  enableAuditLogging: boolean;
  allowKeystrokeCapture: boolean;
  requiredConsentLevel: 'basic' | 'enhanced' | 'explicit';
}

export interface SSOConfig {
  provider: 'saml' | 'oidc';
  issuer: string;
  callbackUrl: string;
  certificate?: string;
  metadata?: string;
}