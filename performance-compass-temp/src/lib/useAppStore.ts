import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RepRole, Rep, DailyMetrics, ClientActivityLog, RecycledData } from './types';
import { generateReps } from './mock-data';

export type UserRole = 'admin' | RepRole;

export interface AuthState {
  user: {
    id: string;
    role: UserRole;
    name: string;
  } | null;
  login: (id: string, role: UserRole, name: string) => void;
  logout: () => void;
}

export interface AppSettingsState {
  reps: Rep[];
  addRep: (rep: Rep) => void;
  mainAppLogo: string | null;
  setMainAppLogo: (dataUrl: string) => void;
  repPhotos: Record<string, string>; // repId -> dataUrl
  setRepPhoto: (repId: string, dataUrl: string) => void;
  customPasswords: Record<string, string>; // repId -> password
  setCustomPassword: (repId: string, password: string) => void;

  // Accountability log: repId -> array of dated submissions (one per date, keyed by date string)
  accountabilityLog: Record<string, DailyMetrics[]>;
  upsertAccountability: (entry: DailyMetrics) => void;
  getAccountabilityForRepAndDate: (repId: string, date: string) => DailyMetrics | undefined;

  // Client Activity Log
  clientActivityLogs: Record<string, ClientActivityLog[]>;
  addClientActivityLog: (log: ClientActivityLog) => void;

  // Admin Settings
  adminPassword?: string;
  setAdminPassword: (password: string) => void;
  adminAvatar?: string | null;
  setAdminAvatar: (dataUrl: string) => void;

  // Recycle Bin
  recycledData: RecycledData[];
  clearedRepMetrics: Record<string, boolean>; // tracks which reps have been wiped
  clearRepData: (repId: string) => void;
  clearRepMetrics: (repId: string) => void;
  restoreRepData: (recycledId: string) => void;
}

export const useAppStore = create<AuthState & AppSettingsState>()(
  persist(
    (set, get) => ({
      reps: generateReps(),
      addRep: (rep) => set((state) => ({ reps: [...state.reps, rep] })),

      user: null,
      login: (id, role, name) => set({ user: { id, role, name } }),
      logout: () => set({ user: null }),

      mainAppLogo: null,
      setMainAppLogo: (dataUrl) => set({ mainAppLogo: dataUrl }),

      repPhotos: {},
      setRepPhoto: (repId, dataUrl) =>
        set((state) => ({
          repPhotos: { ...state.repPhotos, [repId]: dataUrl },
        })),

      customPasswords: {},
      setCustomPassword: (repId, password) =>
        set((state) => ({
          customPasswords: { ...state.customPasswords, [repId]: password },
        })),

      accountabilityLog: {},
      upsertAccountability: (entry) =>
        set((state) => {
          const repLog = state.accountabilityLog[entry.repId] || [];
          const existingIdx = repLog.findIndex((e) => e.date === entry.date);
          const updatedLog = existingIdx !== -1
            ? repLog.map((e, i) => (i === existingIdx ? entry : e))
            : [...repLog, entry];
          return {
            accountabilityLog: {
              ...state.accountabilityLog,
              [entry.repId]: updatedLog,
            },
          };
        }),
      getAccountabilityForRepAndDate: (repId, date) => {
        const log = get().accountabilityLog[repId] || [];
        return log.find((e) => e.date === date);
      },

      clientActivityLogs: {},
      addClientActivityLog: (log) =>
        set((state) => {
          const repLogs = state.clientActivityLogs[log.repId] || [];
          const updatedLogs = [log, ...repLogs]; // prepend latest

          // Calculate metric increments
          let quotesInc = 0;
          let bindsInc = 0;
          let lobInc = 0;

          if (
            log.presentedOutcomeStatus === "Quoted Status" ||
            log.presentedOutcomeStatus === "Sold - FCC" ||
            log.presentedOutcomeStatus === "Sold - FU Close"
          ) {
            quotesInc = 1;
            lobInc = log.linesOfBusiness.length;
          }

          if (
            log.presentedOutcomeStatus === "Sold - FCC" ||
            log.presentedOutcomeStatus === "Sold - FU Close"
          ) {
            bindsInc = 1;
          }

          // Merge increments into today's metrics
          const repAccountability = state.accountabilityLog[log.repId] || [];
          const existingIdx = repAccountability.findIndex((e) => e.date === log.date);
          
          let updatedAccountabilityLog = [...repAccountability];

          if (existingIdx !== -1) {
            const current = repAccountability[existingIdx];
            updatedAccountabilityLog[existingIdx] = {
              ...current,
              quotes: (current.quotes || 0) + quotesInc,
              allstateLobQuoted: (current.allstateLobQuoted || 0) + lobInc,
              binds: (current.binds || 0) + bindsInc,
              allstatePoliciesBound: (current.allstatePoliciesBound || 0) + bindsInc,
            };
          } else {
            // Generate a minimal skeleton if they haven't submitted the main form yet
            const newMetric: DailyMetrics = {
              id: `${log.repId}-${log.date}-synthetic`,
              repId: log.repId,
              date: log.date,
              checkpoint: "eod",
              dials: 0, contacts: 0, talkTimeMinutes: 0, leads: 0,
              quotes: quotesInc, binds: bindsInc, premium: 0,
              endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0, itemsPerPolicy: 0,
              saves: 0, transfers: 0,
              allstateLobQuoted: lobInc,
              allstatePoliciesBound: bindsInc,
            };
            updatedAccountabilityLog.push(newMetric);
          }

          return {
            clientActivityLogs: {
              ...state.clientActivityLogs,
              [log.repId]: updatedLogs,
            },
            accountabilityLog: {
              ...state.accountabilityLog,
              [log.repId]: updatedAccountabilityLog,
            }
          };
        }),
        
      adminPassword: "admin",
      setAdminPassword: (password) => set({ adminPassword: password }),
      
      adminAvatar: null,
      setAdminAvatar: (dataUrl) => set({ adminAvatar: dataUrl }),

      recycledData: [],
      clearedRepMetrics: {},
      clearRepData: (repId) => 
        set((state) => {
          const rep = state.reps.find(r => r.id === repId);
          if (!rep) return state;

          const recycleLog: RecycledData = {
            id: crypto.randomUUID(),
            repId,
            repName: rep.name,
            deletedAt: new Date().toISOString(),
            accountabilityLog: state.accountabilityLog[repId] || [],
            clientActivityLogs: state.clientActivityLogs[repId] || [],
          };

          const newAccountability = { ...state.accountabilityLog };
          delete newAccountability[repId];

          const newClientActivity = { ...state.clientActivityLogs };
          delete newClientActivity[repId];

          return {
            recycledData: [recycleLog, ...state.recycledData],
            accountabilityLog: newAccountability,
            clientActivityLogs: newClientActivity
          };
        }),

      // Clears ALL rep metrics (Key Metrics + all logged data), sends to recycle bin,
      // and writes back zeroed DailyMetrics so dashboards and charts update live to zero.
      clearRepMetrics: (repId) =>
        set((state) => {
          const rep = state.reps.find(r => r.id === repId);
          if (!rep) return state;

          const todayDate = new Date().toISOString().split("T")[0];

          // Snapshot everything for recycle bin
          const recycleLog: RecycledData = {
            id: crypto.randomUUID(),
            repId,
            repName: rep.name,
            deletedAt: new Date().toISOString(),
            accountabilityLog: state.accountabilityLog[repId] || [],
            clientActivityLogs: state.clientActivityLogs[repId] || [],
          };

          // Write a zeroed DailyMetrics entry back so reactive useMemo(s) detect the update
          const zeroedToday: import('./types').DailyMetrics = {
            id: `${repId}-${todayDate}-cleared`,
            repId,
            date: todayDate,
            checkpoint: 'eod',
            dials: 0, contacts: 0, talkTimeMinutes: 0, leads: 0,
            quotes: 0, binds: 0, premium: 0,
            endorsements: 0, retention: 0, crossSells: 0,
            appointments: 0, shows: 0, itemsPerPolicy: 0,
            saves: 0, transfers: 0,
            allstateItemsSold: 0, allstatePoliciesBound: 0,
            quotedHouseholds: 0, allstateLobQuoted: 0,
          };

          return {
            recycledData: [recycleLog, ...state.recycledData],
            // Replace log with single zeroed entry so all charts show zero
            accountabilityLog: { ...state.accountabilityLog, [repId]: [zeroedToday] },
            // Also clear client activity logs
            clientActivityLogs: { ...state.clientActivityLogs, [repId]: [] },
            // Mark as cleared so components can detect this
            clearedRepMetrics: { ...state.clearedRepMetrics, [repId]: true },
          };
        }),

      restoreRepData: (recycledId) => 
        set((state) => {
          const item = state.recycledData.find(d => d.id === recycledId);
          if (!item) return state;

          // Unset the cleared flag so dashboards go back to real data
          const newCleared = { ...state.clearedRepMetrics };
          delete newCleared[item.repId];

          return {
            recycledData: state.recycledData.filter(d => d.id !== recycledId),
            accountabilityLog: {
              ...state.accountabilityLog,
              [item.repId]: item.accountabilityLog
            },
            clientActivityLogs: {
              ...state.clientActivityLogs,
              [item.repId]: item.clientActivityLogs
            },
            clearedRepMetrics: newCleared,
          };
        })
    }),
    {
      name: 'dwyer-compass-v2-storage', // bumped to flush old cache
    }
  )
);
