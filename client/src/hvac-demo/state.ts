import { business, type ServiceSlug } from './config'
export type DemoLead = { id: string; service: ServiceSlug; time: string; source: 'request' | 'missed-call'; status: 'Appointment requested' | 'Follow-up needed' | 'Contacted' | 'Closed' }
export const DEMO_KEY = 'cloudsight-summit-demo-v1'
export function readLeads(): DemoLead[] { try { const x=JSON.parse(sessionStorage.getItem(DEMO_KEY) || '[]'); return Array.isArray(x) ? x.filter((v: DemoLead) => v && business.services.some(s=>s.slug===v.service) && (v.source==='request'||v.source==='missed-call') && typeof v.id==='string' && typeof v.time==='string' && (['Appointment requested','Follow-up needed','Contacted','Closed'].includes(v.status))) : [] } catch { return [] } }
export function saveLead(lead: DemoLead): void { try { sessionStorage.setItem(DEMO_KEY,JSON.stringify([lead,...readLeads()].slice(0,20))) } catch { /* Demo still works in the current view. */ } }
export function makeLead(service: ServiceSlug, time: string, source: DemoLead['source']): DemoLead { return { id: `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, service, time, source, status: source==='request' ? 'Appointment requested' : 'Follow-up needed' } }

export function updateLeadStatus(id: string, status: DemoLead['status']): DemoLead[] { const leads=readLeads().map(lead=>lead.id===id ? {...lead,status} : lead); try { sessionStorage.setItem(DEMO_KEY,JSON.stringify(leads)) } catch { /* Session storage unavailable. */ } return leads }
