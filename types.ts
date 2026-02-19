
import { Timestamp } from 'firebase/firestore';

export type LeadStatus = 'new' | 'contacted' | 'site_visit' | 'booked' | 'lost';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  config: string; // Maps to 'config' in your DB
  source: string;
  message?: string;
  timestamp: Timestamp; // Maps to 'timestamp' in your DB
  status?: LeadStatus; // Optional as existing data might not have it
  lastUpdated?: Timestamp;
}

export interface Note {
  id: string;
  text: string;
  createdAt: Timestamp;
  createdBy: string;
}

export interface KPIStats {
  total: number;
  new: number;
  contacted: number;
  site_visit: number;
  booked: number;
  lost: number;
}
