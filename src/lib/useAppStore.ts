import { create } from 'zustand';
import { TRAINING_DATA } from './training-data';
import { persist } from 'zustand/middleware';
import type {
  RepRole, Rep, DailyMetrics, ClientActivityLog, RecycledData,
  TrainingModule, TrainingProgress, SalesAccountabilityEntry, ServiceAccountabilityEntry,
  TrainingDocument, OnboardingStep, OnboardingProgress, SalesCustomerEntry, ServiceCustomerEntry, AdminUser,
  GlobalBenchmarks, LogCustomerConfig, CustomMetric
} from './types';
import { generateReps } from './mock-data';
import { DEFAULT_BENCHMARKS } from './engine';
import { supabaseService } from './supabaseService';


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
  isFetching: boolean;
  reps: Rep[];
  addRep: (rep: Rep) => void;
  updateRepName: (id: string, name: string) => void;
  mainAppLogo: string | null;
  setMainAppLogo: (dataUrl: string) => void;
  repPhotos: Record<string, string>; // repId -> dataUrl
  setRepPhoto: (repId: string, dataUrl: string) => void | Promise<void>;
  removeRepPhoto: (repId: string) => void | Promise<void>;
  customPasswords: Record<string, string>; // repId -> password
  setCustomPassword: (repId: string, password: string) => void;

  // Accountability log: repId -> array of dated submissions (one per date, keyed by date string)
  accountabilityLog: Record<string, DailyMetrics[]>;
  upsertAccountability: (entry: DailyMetrics) => void;
  getAccountabilityForRepAndDate: (repId: string, date: string) => DailyMetrics | undefined;

  // Client Activity Log
  clientActivityLogs: Record<string, ClientActivityLog[]>;
  addClientActivityLog: (log: ClientActivityLog) => void;
  updateClientActivityLog: (repId: string, logId: string, updates: Partial<ClientActivityLog>) => void;
  removeClientActivityLog: (repId: string, logId: string) => void;
  importCustomers: (repId: string, logs: ClientActivityLog[]) => Promise<void>;

  // Admin Settings
  adminPassword?: string;
  setAdminPassword: (password: string) => void;
  adminAvatar?: string | null;
  setAdminAvatar: (dataUrl: string) => void | Promise<void>;
  removeAdminAvatar: () => void | Promise<void>;

  admins: AdminUser[];
  addAdmin: (admin: AdminUser) => void;
  removeAdmin: (id: string) => void;
  updateAdminName: (id: string, name: string) => void;
  updateAdminPassword: (id: string, password: string) => void;

  // Recycle Bin
  recycledData: RecycledData[];
  clearedRepMetrics: Record<string, boolean>; // tracks which reps have been wiped
  clearRepData: (repId: string) => void;
  clearRepMetrics: (repId: string, isFullClear?: boolean, fieldsToClear?: string[]) => void;
  restoreRepData: (recycledId: string) => void;
  clearRecycleBin: () => Promise<void>;
  deleteRep: (repId: string) => void;
  updateRepRole: (repId: string, role: RepRole) => void;

  // Training Schedule
  trainingModules: TrainingModule[];
  setTrainingModules: (modules: TrainingModule[]) => void;
  trainingProgress: TrainingProgress[];
  updateTrainingProgress: (progress: TrainingProgress) => void;
  getTrainingProgressForRep: (repId: string) => TrainingProgress[];
  toggleTrainingModule: (repId: string, moduleId: string) => void;

  // Team Accountability
  salesAccountability: SalesAccountabilityEntry[];
  addSalesAccountability: (entry: SalesAccountabilityEntry) => void;
  serviceAccountability: ServiceAccountabilityEntry[];
  addServiceAccountability: (entry: ServiceAccountabilityEntry) => void;

  // Training Data
  trainingDocuments: TrainingDocument[];
  addTrainingDocument: (doc: TrainingDocument) => void;
  removeTrainingDocument: (docId: string) => void;

  // Onboarding
  onboardingSteps: OnboardingStep[];
  setOnboardingSteps: (steps: OnboardingStep[]) => void;
  onboardingProgress: OnboardingProgress[];
  updateOnboardingProgress: (progress: OnboardingProgress) => void;

  // Customer/Quote Views
  salesCustomerEntries: SalesCustomerEntry[];
  addSalesCustomerEntry: (entry: SalesCustomerEntry) => void;
  removeSalesCustomerEntry: (id: string) => void;
  updateSalesCustomerEntry: (id: string, entry: Partial<SalesCustomerEntry>) => void;
  serviceCustomerEntries: ServiceCustomerEntry[];
  addServiceCustomerEntry: (entry: ServiceCustomerEntry) => void;
  removeServiceCustomerEntry: (id: string) => void;
  updateServiceCustomerEntry: (id: string, entry: Partial<ServiceCustomerEntry>) => void;

  // Global Benchmarks
  benchmarks: GlobalBenchmarks;
  updateBenchmarks: (benchmarks: GlobalBenchmarks) => void;

  // Leaderboard Column Visibility
  leaderboardVisibility: Record<string, string[]>;
  updateLeaderboardVisibility: (role: string, cols: string[]) => void;

  // Log Customer Menu Config
  logCustomerConfig: LogCustomerConfig;
  updateLogCustomerConfig: (config: LogCustomerConfig) => void;

  // Custom Metrics
  customMetrics: CustomMetric[];
  addCustomMetric: (metric: CustomMetric) => void;
  removeCustomMetric: (id: string) => void;
  restoreCustomMetric: (id: string) => void;
  deleteCustomMetricPermanently: (id: string) => void;
  updateCustomMetric: (id: string, updates: Partial<CustomMetric>) => void;

  // Google Sheets Sync
  fetchUsers: () => Promise<void>;
  fetchMetrics: () => Promise<void>;
  fetchCustomers: () => Promise<void>;
  fetchDeletedCustomers: () => Promise<void>;
  fetchAllData: () => Promise<void>;
  syncMetric: (metric: { type: string, data: any, repId: string, date: string }) => Promise<void>;
  // Base Metrics Visibility
  disabledBaseMetrics: string[];
  toggleBaseMetric: (metricKey: string) => void;
  subscribeToRealtime: () => () => void;
  // Metric Sections
  baseMetricsSections: Record<string, string>; // role-metricId -> 'main' | 'secondary'
  setBaseMetricSection: (metricKey: string, section: string) => void;
  baseMetricsVisibility: Record<string, ("daily" | "weekly" | "monthly")[]>;
  setBaseMetricVisibility: (metricKey: string, visibility: ("daily" | "weekly" | "monthly")[]) => void;

  // Assistant Settings
  assistantKnowledgeBaseUrl: string;
  setAssistantKnowledgeBaseUrl: (url: string) => void;
  assistantMode: 'floating' | 'window';
  setAssistantMode: (mode: 'floating' | 'window') => void;
  assistantLoadingBarVisible: boolean;
  setAssistantLoadingBarVisible: (visible: boolean) => void;
}


export const useAppStore = create<AuthState & AppSettingsState>()(
  persist(
    (set, get) => ({
      baseMetricsSections: {
        // Sales Metrics (Romeo's Screenshot)
        "sales-allstateItemsSold": "main",
        "sales-allstateLobQuoted": "main",
        "sales-talkTimeMinutes": "main",
        "sales-dials": "main",
        "sales-lifeReferrals": "main",
        "sales-premium": "main",
        "sales-googleReviews": "main",
        "sales-clientReferralReceived": "main",
        "sales-endorsements": "secondary",
        "sales-retention": "secondary",
        "sales-crossSells": "secondary",
        "sales-appointments": "secondary",
        "sales-shows": "secondary",
        "sales-itemsPerPolicy": "secondary",
        "sales-saves": "secondary",
        "sales-transfers": "secondary",
        "sales-contacts": "secondary",
        "sales-allstatePoliciesBound": "secondary",
        "sales-ivantageLinesQuoted": "secondary",
        "sales-ivantageSold": "secondary",
        "sales-inboundTransfer": "secondary",
        "sales-ricochetCalls": "main",
        "sales-ricochetTalkTime": "main",
        "sales-ringCentralCalls": "main",
        "sales-ringCentralTalkTime": "main",
        "service-ricochetCalls": "main",
        "service-ricochetTalkTime": "main",
        "service-ringCentralCalls": "main",
        "service-ringCentralTalkTime": "main",

        // Service Metrics (Melissa's Screenshot)
        "service-workingTime": "main",
        "service-successDay": "main",
        "service-dials": "main",
        "service-inboundCalls": "main",
        "service-outboundCalls": "main",
        "service-emailsResolved": "main",
        "service-talkTimeMinutes": "main",
        "service-policyReviews": "main",
        "service-allstateItemsSold": "main",
        "service-sgTotalQuotedHHs": "main",
        "service-customerSaves": "main",
        "service-cancelRewritePolicies": "main",
        "service-googleReviews": "main",
        "service-lifeReferrals": "main",
        "service-allstateQuotedHHs": "main",
        "service-clientReferrals": "main",
        "service-neglectedTodos": "main",
        "service-proactiveReferrals": "main",
        "service-renewalReviews": "main",
      },
      setBaseMetricSection: (metricKey, section) => 
        set((state) => {
          const next = { ...state.baseMetricsSections, [metricKey]: section };
          supabaseService.saveMetric({
            repId: 'system',
            date: 'global',
            type: 'Base Metric Sections',
            data: next
          });
          return { baseMetricsSections: next };
        }),
      baseMetricsVisibility: {},
      setBaseMetricVisibility: (metricKey, visibility) => 
        set((state) => {
          const next = { ...state.baseMetricsVisibility, [metricKey]: visibility };
          supabaseService.saveMetric({
            repId: 'system',
            date: 'global',
            type: 'Base Metric Visibility',
            data: { metricKey, visibility }
          }).catch(e => console.error("Error saving metric visibility:", e));
          return { baseMetricsVisibility: next };
        }),

      assistantKnowledgeBaseUrl: '',
      setAssistantKnowledgeBaseUrl: (url) => set({ assistantKnowledgeBaseUrl: url }),
      assistantMode: 'window',
      setAssistantMode: (mode) => set({ assistantMode: mode }),
      assistantLoadingBarVisible: false,
      setAssistantLoadingBarVisible: (visible) => set({ assistantLoadingBarVisible: visible }),

      customMetrics: [],
       addCustomMetric: (metric) => set((state) => {
        // Sync new custom metric to Supabase
        supabaseService.saveMetric({
          repId: 'system',
          date: 'global',
          type: `Custom Metric Definition: ${metric.id}`,
          data: metric as any
        });
        return { customMetrics: [...state.customMetrics, metric] };
      }),
      removeCustomMetric: (id) => set((state) => {
        const updated = state.customMetrics.map(m => m.id === id ? { ...m, isDeleted: true } : m);
        const metric = updated.find(m => m.id === id);
        if (metric) {
          supabaseService.saveMetric({
            repId: 'system',
            date: 'global',
            type: `Custom Metric Definition: ${metric.id}`,
            data: metric as any
          });
        }
        return { customMetrics: updated };
      }),
      restoreCustomMetric: (id) => set((state) => {
        const updated = state.customMetrics.map(m => m.id === id ? { ...m, isDeleted: false } : m);
        const metric = updated.find(m => m.id === id);
        if (metric) {
          supabaseService.saveMetric({
            repId: 'system',
            date: 'global',
            type: `Custom Metric Definition: ${metric.id}`,
            data: metric as any
          });
        }
        return { customMetrics: updated };
      }),
      deleteCustomMetricPermanently: (id) => set((state) => {
        // Sync permanent deletion to Supabase
        supabaseService.deleteMetricDefinitionPermanently(id);
        const updated = state.customMetrics.filter(m => m.id !== id);
        return { customMetrics: updated };
      }),
      updateCustomMetric: (id, updates) => set((state) => {
        const updated = state.customMetrics.map(m => m.id === id ? { ...m, ...updates } : m);
        const metric = updated.find(m => m.id === id);
        if (metric) {
          supabaseService.saveMetric({
            repId: 'system',
            date: 'global',
            type: `Custom Metric Definition: ${metric.id}`,
            data: metric as any
          });
        }
        return { customMetrics: updated };
      }),
      disabledBaseMetrics: [],
      toggleBaseMetric: (metricKey) => set((state) => {
        const current = state.disabledBaseMetrics;
        const exists = current.includes(metricKey);
        return {
          disabledBaseMetrics: exists 
            ? current.filter(k => k !== metricKey)
            : [...current, metricKey]
        };
      }),
      benchmarks: DEFAULT_BENCHMARKS,
      updateBenchmarks: (benchmarks) => set({ benchmarks }),
      leaderboardVisibility: {},
      updateLeaderboardVisibility: (role, cols) =>
        set((state) => {
          const newVisibility = {
            ...state.leaderboardVisibility,
            [role]: cols
          };
          
          // Sync to Supabase for global persistence
          supabaseService.saveMetric({
            repId: 'admin',
            date: 'global',
            type: 'System Config',
            data: { leaderboardVisibility: newVisibility }
          }).catch(err => console.error("Failed to save System Config to Supabase", err));

          return { leaderboardVisibility: newVisibility };
        }),
      logCustomerConfig: {
        leadSources: ["Avenge Digital", "Call In", "Client Referral", "Connect Auto/Home", "Cross Sell", "Everquote Auto/Home", "Facebook", "Google Search", "Mailer", "NCC Auto/Home", "Referral at Service", "Rewrite", "SF Auto/Home", "Website", "Winback", "Media Alpha", "Quin Street", "referral at service inbound", "referral at service outbound"],
        dispositionTypes: ["Presented Outcome", "Not Presented Outcome", "FU Sold"],
        presentedOutcomes: ["Sold - FCC", "Sold - FU Close", "FU Appt Scheduled", "Quoted Status"],
        notPresentedOutcomes: ["No Contact", "Ineligible", "No Quote", "Price", "Other"],
        linesOfBusiness: ["Auto", "Home/Condo", "Renters", "PUP", "Flood", "Landlord", "Motorcycle", "RV/ORV", "Boat", "Life Referral", "Ivantage"],
        autoLimits: ["15/30", "25/50", "50/100", "100/300", "250/500"]
      },
      updateLogCustomerConfig: (config) => set({ logCustomerConfig: config }),
      isFetching: false,
      reps: [], // Start empty to force cloud load
      addRep: (rep) => set((state) => {
        supabaseService.saveUser({ ...rep, type: 'Agent', username: rep.name.toLowerCase() });
        return { reps: [...state.reps, rep] };
      }),
      updateRepName: (id, name) => set((state) => {
        const newReps = state.reps.map(r => r.id === id ? { ...r, name } : r);

        const newUser = state.user?.id === id ? { ...state.user, name } : state.user;
        return { reps: newReps, user: newUser };
      }),

      user: null,
      login: (id, role, name) => set({ user: { id, role, name } }),
      logout: () => set({ user: null }),

      mainAppLogo: null,
      setMainAppLogo: (dataUrl) => set({ mainAppLogo: dataUrl }),

      repPhotos: {},
      setRepPhoto: async (repId, dataUrl) => {
        // Optimistic update
        set((state) => ({
          repPhotos: { ...state.repPhotos, [repId]: dataUrl },
        }));
        // Background upload to cloud
        const res = await supabaseService.uploadAvatar(repId, dataUrl);
        if (res?.success && res.url && res.url !== dataUrl) {
          set((state) => ({
            repPhotos: { ...state.repPhotos, [repId]: res.url },
          }));
        }
      },
      removeRepPhoto: async (repId) => {
        set((state) => {
          const next = { ...state.repPhotos };
          delete next[repId];
          return { repPhotos: next };
        });
        await supabaseService.uploadAvatar(repId, null);
      },

      customPasswords: {},
      setCustomPassword: (repId, password) =>
        set((state) => {
          // Sync password change to Supabase
          supabaseService.updateUser(repId, { password });
          return {
            customPasswords: { ...state.customPasswords, [repId]: password },
          };
        }),

      accountabilityLog: {},
      upsertAccountability: (entry) =>
        set((state) => {
          const repLog = state.accountabilityLog[entry.repId] || [];
          const existingIdx = repLog.findIndex((e) => e.date === entry.date);
          const updatedLog = existingIdx !== -1
            ? repLog.map((e, i) => (i === existingIdx ? entry : e))
            : [...repLog, entry];
          const newCleared = { ...state.clearedRepMetrics };
          delete newCleared[entry.repId];

          // Sync full DailyMetrics entry to Supabase (all fields)
          supabaseService.saveMetric({
            repId: entry.repId,
            date: entry.date,
            type: 'Daily Accountability',
            data: entry as unknown as Record<string, unknown>
          });

          return {
            accountabilityLog: {
              ...state.accountabilityLog,
              [entry.repId]: updatedLog,
            },
            clearedRepMetrics: newCleared
          };
        }),

      getAccountabilityForRepAndDate: (repId, date) => {
        const log = get().accountabilityLog[repId] || [];
        return log.find((e) => e.date === date);
      },

      clientActivityLogs: {},
      addClientActivityLog: async (log) => {
        const state = get();
        const repId = log.repId;
        const currentLogs = state.clientActivityLogs[repId] || [];
        const updatedLogs = [log, ...currentLogs];

        // 1. Calculate metric increments locally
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

        const rep = state.reps.find(r => r.id === log.repId);
        const isService = rep?.role === "service";

        let sgOppsCreatedInc = 0;
        let sgLifeReferralsSentInc = 0;
        let sgTotalQuotedHHsInc = 0;
        let sgCrossSellQuotedHHsInc = 0;
        let sgReferralHHsInc = 0;
        let sgReferralsQuotedBySelfInc = 0;
        let sgOutboundQuotedHHsInc = 0;
        let sgOutboundGrossSellsBySelfInc = 0;
        let sgInboundGrossSellsBySelfInc = 0;

        if (isService) {
          if (quotesInc > 0) {
            sgOppsCreatedInc = 1;
            sgTotalQuotedHHsInc = 1;

            if (log.linesOfBusiness.includes("Life Referral")) {
              sgLifeReferralsSentInc = 1;
            }
            if (log.leadSource === "Cross Sell") {
              sgCrossSellQuotedHHsInc = 1;
            }
            if (
              log.leadSource === "Client Referral" ||
              log.leadSource === "Referral at Service" ||
              log.leadSource === "referral at service inbound" ||
              log.leadSource === "referral at service outbound"
            ) {
              sgReferralHHsInc = 1;
              sgReferralsQuotedBySelfInc = 1;
            }
            if (
              log.leadSource === "Winback" ||
              log.leadSource === "Mailer" ||
              log.leadSource === "Facebook" ||
              log.leadSource === "Website" ||
              log.leadSource === "referral at service outbound"
            ) {
              sgOutboundQuotedHHsInc = 1;
            }
          }
          if (bindsInc > 0) {
            if (
              log.leadSource === "referral at service inbound" ||
              log.leadSource === "Call In"
            ) {
              sgInboundGrossSellsBySelfInc = 1;
            } else {
              sgOutboundGrossSellsBySelfInc = 1;
            }
          }
        }

        let updatedAccountabilityState = { ...state.accountabilityLog };
        
        // 1.1 Update the rep's own accountability log
        const repAccountability = updatedAccountabilityState[log.repId] || [];
        const existingIdx = repAccountability.findIndex((e) => e.date === log.date);
        let updatedRepLogs = [...repAccountability];

        if (existingIdx !== -1) {
          const current = repAccountability[existingIdx];
          updatedRepLogs[existingIdx] = {
            ...current,
            quotes: (current.quotes || 0) + quotesInc,
            allstateLobQuoted: (current.allstateLobQuoted || 0) + lobInc,
            binds: (current.binds || 0) + bindsInc,
            allstatePoliciesBound: (current.allstatePoliciesBound || 0) + bindsInc,
            allstateItemsSold: (current.allstateItemsSold || 0) + bindsInc * lobInc,
            // Service metrics increments
            sgOppsCreated: (current.sgOppsCreated || 0) + sgOppsCreatedInc,
            sgTotalQuotedHHs: (current.sgTotalQuotedHHs || 0) + sgTotalQuotedHHsInc,
            sgLifeReferralsSent: (current.sgLifeReferralsSent || 0) + sgLifeReferralsSentInc,
            sgCrossSellQuotedHHs: (current.sgCrossSellQuotedHHs || 0) + sgCrossSellQuotedHHsInc,
            sgReferralHHs: (current.sgReferralHHs || 0) + sgReferralHHsInc,
            sgReferralsQuotedBySelf: (current.sgReferralsQuotedBySelf || 0) + sgReferralsQuotedBySelfInc,
            sgOutboundQuotedHHs: (current.sgOutboundQuotedHHs || 0) + sgOutboundQuotedHHsInc,
            sgOutboundGrossSellsBySelf: (current.sgOutboundGrossSellsBySelf || 0) + sgOutboundGrossSellsBySelfInc,
            sgInboundGrossSellsBySelf: (current.sgInboundGrossSellsBySelf || 0) + sgInboundGrossSellsBySelfInc,
          };
        } else {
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
            allstateItemsSold: bindsInc * lobInc,
            // Service metrics
            sgOppsCreated: sgOppsCreatedInc,
            sgTotalQuotedHHs: sgTotalQuotedHHsInc,
            sgLifeReferralsSent: sgLifeReferralsSentInc,
            sgCrossSellQuotedHHs: sgCrossSellQuotedHHsInc,
            sgReferralHHs: sgReferralHHsInc,
            sgReferralsQuotedBySelf: sgReferralsQuotedBySelfInc,
            sgOutboundQuotedHHs: sgOutboundQuotedHHsInc,
            sgOutboundGrossSellsBySelf: sgOutboundGrossSellsBySelfInc,
            sgInboundGrossSellsBySelf: sgInboundGrossSellsBySelfInc,
          };
          updatedRepLogs.push(newMetric);
        }
        updatedAccountabilityState[log.repId] = updatedRepLogs;

        // 1.2 Credit the referring agent if applicable
        if (log.referredByAgentId) {
          const referrerId = log.referredByAgentId;
          const referrerLogs = updatedAccountabilityState[referrerId] || [];
          const refIdx = referrerLogs.findIndex(e => e.date === log.date);
          let updatedRefLogs = [...referrerLogs];

          if (refIdx !== -1) {
            updatedRefLogs[refIdx] = {
              ...updatedRefLogs[refIdx],
              clientReferrals: (updatedRefLogs[refIdx].clientReferrals || 0) + 1,
              clientReferralReceived: true
            };
          } else {
            const newRefMetric: DailyMetrics = {
              id: `${referrerId}-${log.date}-synthetic-ref`,
              repId: referrerId,
              date: log.date,
              checkpoint: "eod",
              dials: 0, contacts: 0, talkTimeMinutes: 0, leads: 0,
              quotes: 0, binds: 0, premium: 0,
              endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0, itemsPerPolicy: 0,
              saves: 0, transfers: 0,
              clientReferrals: 1,
              clientReferralReceived: true
            };
            updatedRefLogs.push(newRefMetric);
          }
          updatedAccountabilityState[referrerId] = updatedRefLogs;
        }

        const newSalesEntry = {
          id: log.id,
          repId: log.repId,
          date: log.date,
          clientName: log.clientName,
          email: log.email,
          phone: log.phone,
          leadSource: log.leadSource,
          priorCarrier: log.priorCarrier,
          status: log.currentStatus || "quoted",
          linesOfBusiness: log.linesOfBusiness,
          premium: 0,
          timestamp: log.timestamp,
          referredByAgentId: log.referredByAgentId
        } as import('./types').SalesCustomerEntry;

        // 2. Sync to Supabase
        try {
          await Promise.all([
            supabaseService.saveMetric({
              repId: log.repId,
              date: log.date,
              type: 'Client Activity',
              data: log as unknown as Record<string, unknown>
            }),
            supabaseService.saveCustomer(log as unknown as Record<string, unknown>),
            log.referredByAgentId ? supabaseService.saveReferral({
              id: `ref-${log.id}`,
              repId: log.referredByAgentId,
              repName: state.reps.find(r => r.id === log.referredByAgentId)?.name || '',
              date: log.date,
              clientName: log.clientName,
              referredToAgentId: log.repId,
              referredToAgentName: state.reps.find(r => r.id === log.repId)?.name || '',
              status: log.currentStatus || 'pending',
              notes: '',
              timestamp: log.timestamp,
            } as any) : Promise.resolve()
          ]);
        } catch (err) {
          console.error('Failed to sync to Supabase:', err);
          throw err;
        }

        // 3. Update local state
        set({
          clientActivityLogs: {
            ...state.clientActivityLogs,
            [log.repId]: updatedLogs,
          },
          accountabilityLog: updatedAccountabilityState,
          salesCustomerEntries: [newSalesEntry, ...state.salesCustomerEntries],
          clearedRepMetrics: (() => {
            const nc = { ...state.clearedRepMetrics };
            delete nc[log.repId];
            return nc;
          })()
        });

        // 4. Sync the updated accountability entries back to Supabase
        const updatedRepEntry = updatedAccountabilityState[log.repId].find(e => e.date === log.date);
        if (updatedRepEntry) {
          await supabaseService.saveMetric({
            repId: log.repId,
            date: log.date,
            type: 'Daily Accountability',
            data: updatedRepEntry as unknown as Record<string, unknown>
          });
        }

        if (log.referredByAgentId) {
          const updatedRefEntry = updatedAccountabilityState[log.referredByAgentId].find(e => e.date === log.date);
          if (updatedRefEntry) {
            await supabaseService.saveMetric({
              repId: log.referredByAgentId,
              date: log.date,
              type: 'Daily Accountability',
              data: updatedRefEntry as unknown as Record<string, unknown>
            });
          }
        }
      },
      updateClientActivityLog: (repId, logId, updates) =>
        set((state) => {
          const repLogs = state.clientActivityLogs[repId] || [];
          const updatedLogs = repLogs.map(l => l.id === logId ? { ...l, ...updates } : l);
          
          // Sync updated log
          const updatedOne = updatedLogs.find(l => l.id === logId);
          if (updatedOne) {
            supabaseService.saveCustomer(updatedOne as any);
            supabaseService.saveMetric({
              repId, date: updatedOne.date, type: 'Client Activity',
              data: updatedOne as any
            });
          }

          let updatedSalesEntries = state.salesCustomerEntries;
          if (updates.currentStatus) {
            updatedSalesEntries = state.salesCustomerEntries.map(e => 
              e.id === logId ? { ...e, status: updates.currentStatus as any } : e
            );
          }
          return {
            clientActivityLogs: {
              ...state.clientActivityLogs,
              [repId]: updatedLogs
            },
            salesCustomerEntries: updatedSalesEntries
          };
        }),
      removeClientActivityLog: async (repId, logId) => {
        const state = get();
        const repLogs = state.clientActivityLogs[repId] || [];
        const logToDelete = repLogs.find(l => l.id === logId);
        if (!logToDelete) return;

        const salesEntry = state.salesCustomerEntries.find(e => e.id === logId);

        const recycleLog = {
          id: crypto.randomUUID(),
          repId,
          repName: state.reps.find(r => r.id === repId)?.name || "Unknown",
          deletedAt: new Date().toISOString(),
          accountabilityLog: [],
          clientActivityLogs: [logToDelete],
          deletedSalesEntries: salesEntry ? [salesEntry] : []
        } as import('./types').RecycledData;

        // Sync deletion to Supabase
        await supabaseService.softDeleteCustomer(logId, logToDelete);

        set((state) => ({
          clientActivityLogs: {
            ...state.clientActivityLogs,
            [repId]: repLogs.filter(l => l.id !== logId)
          },
          salesCustomerEntries: state.salesCustomerEntries.filter(e => e.id !== logId),
          recycledData: [recycleLog, ...state.recycledData]
        }));
      },

      importCustomers: async (repId, logs) => {
        const state = get();
        const currentLogs = state.clientActivityLogs[repId] || [];
        
        // Save all to Supabase in parallel
        try {
          await Promise.all(logs.map(log => supabaseService.saveCustomer(log)));
        } catch (err) {
          console.error("Failed to save imported customers to Supabase:", err);
          throw err;
        }

        // Add to local state
        const updatedLogs = [...currentLogs];
        const newSalesEntries: SalesCustomerEntry[] = [];

        logs.forEach(log => {
          // Check if already exists in local logs to avoid duplicates
          if (!updatedLogs.some(l => l.id === log.id)) {
            updatedLogs.push(log);
          }
          
          const newEntry: SalesCustomerEntry = {
            id: log.id,
            repId: log.repId,
            date: log.date,
            clientName: log.clientName,
            email: log.email,
            phone: log.phone,
            leadSource: log.leadSource as any,
            priorCarrier: log.priorCarrier,
            status: log.currentStatus as any || "quoted",
            linesOfBusiness: log.linesOfBusiness,
            timestamp: log.timestamp,
            referredByAgentId: log.referredByAgentId
          };

          if (!state.salesCustomerEntries.some(e => e.id === newEntry.id)) {
            newSalesEntries.push(newEntry);
          }
        });

        // Sort updated logs by timestamp desc
        updatedLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        set({
          clientActivityLogs: {
            ...state.clientActivityLogs,
            [repId]: updatedLogs
          },
          salesCustomerEntries: [
            ...newSalesEntries,
            ...state.salesCustomerEntries
          ]
        });
      },

      adminPassword: "admin",
      setAdminPassword: (password) => set({ adminPassword: password }),

      adminAvatar: null,
      setAdminAvatar: async (dataUrl) => {
        set({ adminAvatar: dataUrl });
        const adminId = get().user?.id || 'admin-root';
        const res = await supabaseService.uploadAvatar(adminId, dataUrl);
        if (res?.success && res.url && res.url !== dataUrl) {
          set({ adminAvatar: res.url });
        }
      },
      removeAdminAvatar: async () => {
        set({ adminAvatar: null });
        const adminId = get().user?.id || 'admin-root';
        await supabaseService.uploadAvatar(adminId, null);
      },

      admins: [{ id: "admin-root", username: "admin", password: "admin", name: "Master Admin" }],
      addAdmin: (admin) => set((state) => {
        supabaseService.saveUser({ ...admin, type: 'Admin', role: 'admin', team: 'Admin' });
        return { admins: [...state.admins, admin] };
      }),
      removeAdmin: (id) => set((state) => ({ admins: state.admins.filter(a => a.id !== id) })),

      updateAdminName: (id, name) => set((state) => {
        const newAdmins = state.admins.map(a => a.id === id ? { ...a, name } : a);
        const newUser = state.user?.id === id ? { ...state.user, name } : state.user;
        return { admins: newAdmins, user: newUser };
      }),
      updateAdminPassword: (id, password) => set((state) => {
        // Sync admin password change to Supabase
        supabaseService.updateUser(id, { password });
        return {
          admins: state.admins.map(a => a.id === id ? { ...a, password } : a)
        };
      }),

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

      // Clears specific fields or ALL rep metrics (Key Metrics + all logged data), sends to recycle bin,
      // and writes back zeroed DailyMetrics so dashboards and charts update live to zero.
      clearRepMetrics: (repId, isFullClear = false, fieldsToClear) =>
        set((state) => {
          const rep = state.reps.find(r => r.id === repId);
          if (!rep) return state;

          const todayDate = new Date().toISOString().split("T")[0];
          const currentLog = state.accountabilityLog[repId] || [];
          const todayEntry = currentLog.find(e => e.date === todayDate);

          // Snapshot everything for recycle bin BEFORE clearing
          const recycleLog: RecycledData = {
            id: crypto.randomUUID(),
            repId,
            repName: rep.name,
            deletedAt: new Date().toISOString(),
            accountabilityLog: [...currentLog],
            clientActivityLogs: state.clientActivityLogs[repId] || [],
          };

          let zeroedToday: import('./types').DailyMetrics;

          if (fieldsToClear && fieldsToClear.length > 0 && todayEntry) {
            // Partial clear of specific fields
            zeroedToday = { ...todayEntry };
            fieldsToClear.forEach(f => {
              if (typeof (zeroedToday as any)[f] === 'number') {
                (zeroedToday as any)[f] = 0;
              } else if (typeof (zeroedToday as any)[f] === 'string') {
                (zeroedToday as any)[f] = "";
              }
            });
          } else {
            // Full clear - Exhaustive reset of all tracked metrics
            zeroedToday = {
              id: `${repId}-${todayDate}-cleared`,
              repId,
              date: todayDate,
              checkpoint: 'eod',
              dials: 0, contacts: 0, talkTimeMinutes: 0, leads: 0,
              ricochetCalls: 0, ricochetTalkTime: 0, ringCentralCalls: 0, ringCentralTalkTime: 0,
              quotes: 0, binds: 0, premium: 0,
              endorsements: 0, retention: 0, crossSells: 0,
              appointments: 0, shows: 0, itemsPerPolicy: 0,
              saves: 0, transfers: 0,
              allstateItemsSold: 0, allstatePoliciesBound: 0,
              quotedHouseholds: 0, allstateLobQuoted: 0, ivantageLinesQuoted: 0,
              proactiveReferrals: 0, customerSaves: 0, policyReviews: 0,
              renewalReviews: 0, inboundCalls: 0, outboundCalls: 0,
              emailsResolved: 0, googleReviews: 0, lifeReferrals: 0,
              allstateQuotedHHs: 0, ivantageSold: 0,
              neglectedTodos: 0, sgOppsCreated: 0, sgLifeReferralsSent: 0,
              sgTotalQuotedHHs: 0, sgCrossSellQuotedHHs: 0, 
              googleReviewObtained: false, clientReferralReceived: false, clientReferrals: 0,
              lifeRetirementReferralMade: false, successDay: false, 
              serviceTime: "0-30", workingTime: "", linesPerHousehold: 0,
              cancelRewritePolicies: 0, daysHighlights: "", notesForLeadership: "",
              telemarketerTransfers: 0, inboundTransfer: 0, comments: "",
            };
          }

          return {
            recycledData: [recycleLog, ...state.recycledData],
            // Update only the current day's entry or replace the whole log if full clear
            accountabilityLog: {
              ...state.accountabilityLog,
              [repId]: fieldsToClear ? currentLog.map(e => e.date === todayDate ? zeroedToday : e) : [zeroedToday]
            },
            // Clear client activity logs only on full clear
            clientActivityLogs: {
              ...state.clientActivityLogs,
              [repId]: fieldsToClear ? state.clientActivityLogs[repId] : []
            },
            clearedRepMetrics: { ...state.clearedRepMetrics, [repId]: !fieldsToClear || fieldsToClear.length === 0 },
          };
        }),

      restoreRepData: async (recycledId) => {
        const state = get();
        const item = state.recycledData.find(d => d.id === recycledId);
        if (!item) return;

        // Restore customers in Supabase if any
        if (item.clientActivityLogs) {
          for (const log of item.clientActivityLogs) {
            await supabaseService.restoreCustomer(log.id, log);
          }
        }
        if (item.deletedSalesEntries) {
          for (const entry of item.deletedSalesEntries) {
            await supabaseService.restoreCustomer(entry.id, entry);
          }
        }
        if (item.deletedServiceEntries) {
          for (const entry of item.deletedServiceEntries) {
            await supabaseService.restoreCustomer(entry.id, entry);
          }
        }

        set((state) => {
          // Unset the cleared flag so dashboards go back to real data
          const newCleared = { ...state.clearedRepMetrics };
          delete newCleared[item.repId];

          let updatedReps = [...state.reps];
          if (item.recycledRep) {
            supabaseService.updateUser(item.repId, { role: item.recycledRep.role });
            if (!updatedReps.find(r => r.id === item.repId)) {
              updatedReps.push(item.recycledRep);
            }
          }

          return {
            reps: updatedReps,
            recycledData: state.recycledData.filter(d => d.id !== recycledId),
            accountabilityLog: {
              ...state.accountabilityLog,
              [item.repId]: item.accountabilityLog
            },
            clientActivityLogs: {
              ...state.clientActivityLogs,
              [item.repId]: item.clientActivityLogs
            },
            salesCustomerEntries: [
              ...(item.deletedSalesEntries || []),
              ...state.salesCustomerEntries,
            ],
            serviceCustomerEntries: [
              ...(item.deletedServiceEntries || []),
              ...state.serviceCustomerEntries,
            ],
            clearedRepMetrics: newCleared,
          };
        });
      },

      clearRecycleBin: async () => {
        const state = get();
        for (const item of state.recycledData) {
          if (item.recycledRep) {
            await supabaseService.deleteUserPermanently(item.repId);
          }
        }
        set({ recycledData: [] });
      },

      deleteRep: (repId) =>
        set((state) => {
          const rep = state.reps.find(r => r.id === repId);
          if (!rep) return state;

          supabaseService.deleteUserPermanently(repId);

          const newAccountability = { ...state.accountabilityLog };
          delete newAccountability[repId];

          const newClientActivity = { ...state.clientActivityLogs };
          delete newClientActivity[repId];

          return {
            reps: state.reps.filter(r => r.id !== repId),
            accountabilityLog: newAccountability,
            clientActivityLogs: newClientActivity
          };
        }),

      updateRepRole: (repId, role) =>
        set((state) => {
          const updatedReps = state.reps.map(r => r.id === repId ? { ...r, role } : r);
          const updatedRep = updatedReps.find(r => r.id === repId);
          if (updatedRep) {
            supabaseService.saveUser({ ...updatedRep, type: 'Agent' });
          }
          return { reps: updatedReps };
        }),

      // Training Schedule
      trainingModules: TRAINING_DATA.map((m, index) => ({
        id: m.id,
        title: m.title,
        day: m.page,
        order: index + 1,
        description: m.desc,
      })),
      setTrainingModules: (modules) => set({ trainingModules: modules }),
      trainingProgress: [],
      updateTrainingProgress: (progress) =>
        set((state) => {
          const existingIdx = state.trainingProgress.findIndex(
            (p) => p.moduleId === progress.moduleId && p.repId === progress.repId
          );
          const updatedProgress = existingIdx !== -1
            ? state.trainingProgress.map((p, i) => (i === existingIdx ? progress : p))
            : [...state.trainingProgress, progress];
          return { trainingProgress: updatedProgress };
        }),
      toggleTrainingModule: (repId: string, moduleId: string) =>
        set((state) => {
          const existing = state.trainingProgress.find(p => p.repId === repId && p.moduleId === moduleId);
          const newStatus = existing?.status === 'complete' ? 'not_started' : 'complete';

          const progress: TrainingProgress = {
            repId,
            moduleId,
            status: newStatus,
            completedAt: newStatus === 'complete' ? new Date().toISOString() : undefined
          };

          const existingIdx = state.trainingProgress.findIndex(
            (p) => p.moduleId === moduleId && p.repId === repId
          );
          const updatedProgress = existingIdx !== -1
            ? state.trainingProgress.map((p, i) => (i === existingIdx ? progress : p))
            : [...state.trainingProgress, progress];

          return { trainingProgress: updatedProgress };
        }),
      getTrainingProgressForRep: (repId) => {
        return get().trainingProgress.filter((p) => p.repId === repId);
      },

      // Team Accountability
      salesAccountability: [],
      addSalesAccountability: (entry) =>
        set((state) => ({
          salesAccountability: [entry, ...state.salesAccountability],
        })),
      serviceAccountability: [],
      addServiceAccountability: (entry) =>
        set((state) => ({
          serviceAccountability: [entry, ...state.serviceAccountability],
        })),

      // Training Data
      trainingDocuments: [
        { id: '1jHaDrnycrM7-8xBVOYhRIp6dTgmp7jEE', name: 'Sales Success Guide - Onboarding', type: 'pdf', department: 'sales', fileName: 'RPOA Success Guide - Onboarding.pdf', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1mtmi7AH_jH6SyUrO4lPMDJpkfnVIJAYs', name: 'Closing_Objections', type: 'pdf', department: 'sales', fileName: 'Closing_Objections.pdf', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1Sw29OSpR3md4hUwjctqfTjL9ycB24KC3', name: 'hooks', type: 'pdf', department: 'sales', fileName: 'hooks.pdf', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1Ej3YBtH-wUkxP6MU1oznRB6YN8K5TmnN', name: 'Intro to Canopy Connect 🚀', type: 'mp4', department: 'general', fileName: 'Intro to Canopy Connect 🚀.mp4', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1ifveLqTs2Vvg3Zgo9Z3lm_D7dRjnz3BO', name: 'Intro to HiHello & Hearsay', type: 'mp4', department: 'general', fileName: 'Intro to HiHello & Hearsay.mp4', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1ASJAkNbv30wX9v_PtmQ99fZahvgyRAsf', name: 'Intro to Performology 📈', type: 'mp4', department: 'general', fileName: 'Intro to Performology 📈.mp4', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1tBsB3skRoNOutQVrEJDg5vgDXdZjI7Zw', name: 'Intro to Ricochet Status Guide_ Dispositioning Leads Effectively 📊', type: 'mp4', department: 'sales', fileName: 'Intro to Ricochet Status Guide_ Dispositioning Leads Effectively 📊.mp4', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '18MAhUIrjqibFzE9KJtuCshYvKK2HvWOd', name: 'Intro to Ricochet!', type: 'mp4', department: 'general', fileName: 'Intro to Ricochet!.mp4', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1Xb0UzWByRUHW39OmDB6AKsFHGWD_G3Yk', name: 'Onboarding Schedule Draft', type: 'docx', department: 'general', fileName: 'Onboarding Schedule Draft.docx', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
        { id: '1oUU6kOrKOweUxOuv8dps0XN6-Tc3jp_H', name: 'Orientation Presentation DIG', type: 'pptx', department: 'general', fileName: 'Orientation Presentation DIG.pptx', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
      ],
      addTrainingDocument: (doc) =>
        set((state) => ({
          trainingDocuments: [doc, ...state.trainingDocuments],
        })),
      removeTrainingDocument: (docId) =>
        set((state) => ({
          trainingDocuments: state.trainingDocuments.filter((d) => d.id !== docId),
        })),

      // Onboarding
      onboardingSteps: [
        { id: 'ob-1', title: 'Complete HR Paperwork', description: 'Submit all required HR documents through Insperity', order: 1, category: 'compliance' },
        { id: 'ob-2', title: 'Setup Email & RingCentral', description: 'Get company email and phone system configured', order: 2, category: 'tools' },
        { id: 'ob-3', title: 'Complete Day 1 Training', description: 'Welcome, Insperity Binding, Sales Training', order: 3, category: 'training' },
        { id: 'ob-4', title: 'Complete Day 2 Training', description: 'Sales Training, Objections Review, Call Recordings', order: 4, category: 'training' },
        { id: 'ob-5', title: 'Complete Day 3 Training', description: 'Performology, Digital Card, Canopy, Hearsay, Lead Sources, Ricochet', order: 5, category: 'training' },
        { id: 'ob-6', title: 'Complete Day 5 Training', description: 'Agency Manager meeting, RMPs, Post Sale, eAgent, Coaching, Google Drive, RingCentral', order: 6, category: 'training' },
        { id: 'ob-7', title: 'Setup Digital Business Card', description: 'Create HiHello account and setup digital card', order: 7, category: 'tools' },
        { id: 'ob-8', title: 'Review All Training Data', description: 'Go through all documents in the Training Data tab', order: 8, category: 'training' },
        { id: 'ob-9', title: 'Complete First Accountability Form', description: 'Submit your first daily accountability metrics', order: 9, category: 'setup' },
        { id: 'ob-10', title: 'Shadow Experienced Agent', description: 'Observe at least 5 calls with experienced team member', order: 10, category: 'training' },
      ],
      setOnboardingSteps: (steps) => set({ onboardingSteps: steps }),
      onboardingProgress: [],
      updateOnboardingProgress: (progress) =>
        set((state) => {
          const existingIdx = state.onboardingProgress.findIndex(
            (p) => p.stepId === progress.stepId && p.repId === progress.repId
          );
          const updatedProgress = existingIdx !== -1
            ? state.onboardingProgress.map((p, i) => (i === existingIdx ? progress : p))
            : [...state.onboardingProgress, progress];
          return { onboardingProgress: updatedProgress };
        }),

      // Customer/Quote Views
      salesCustomerEntries: [],
      addSalesCustomerEntry: (entry) =>
        set((state) => ({
          salesCustomerEntries: [entry, ...state.salesCustomerEntries],
        })),
      removeSalesCustomerEntry: async (id) => {
        const state = get();
        const entry = state.salesCustomerEntries.find((e) => e.id === id);
        if (!entry) return;

        const rep = state.reps.find(r => r.id === entry.repId);
        const recycleLog: RecycledData = {
          id: crypto.randomUUID(),
          repId: entry.repId,
          repName: rep?.name || "Unknown",
          deletedAt: new Date().toISOString(),
          accountabilityLog: [],
          clientActivityLogs: [],
          deletedSalesEntries: [entry],
        };

        // Sync deletion to Supabase
        await supabaseService.softDeleteCustomer(id, entry);

        set((state) => ({
          salesCustomerEntries: state.salesCustomerEntries.filter((e) => e.id !== id),
          recycledData: [recycleLog, ...state.recycledData],
        }));
      },
      updateSalesCustomerEntry: (id, entry) =>
        set((state) => {
          let updatedClientActivityLogs = { ...state.clientActivityLogs };
          if (entry.status) {
            const existingEntry = state.salesCustomerEntries.find(e => e.id === id);
            if (existingEntry) {
              const repId = existingEntry.repId;
              const repLogs = updatedClientActivityLogs[repId] || [];
              updatedClientActivityLogs[repId] = repLogs.map(l => 
                l.id === id ? { ...l, currentStatus: entry.status } : l
              );
            }
          }
          return {
            salesCustomerEntries: state.salesCustomerEntries.map((e) =>
              e.id === id ? { ...e, ...entry } : e
            ),
            clientActivityLogs: updatedClientActivityLogs
          };
        }),
      serviceCustomerEntries: [],
      addServiceCustomerEntry: (entry) =>
        set((state) => ({
          serviceCustomerEntries: [entry, ...state.serviceCustomerEntries],
        })),
      removeServiceCustomerEntry: async (id) => {
        const state = get();
        const entry = state.serviceCustomerEntries.find((e) => e.id === id);
        if (!entry) return;

        const rep = state.reps.find(r => r.id === entry.repId);
        const recycleLog: RecycledData = {
          id: crypto.randomUUID(),
          repId: entry.repId,
          repName: rep?.name || "Unknown",
          deletedAt: new Date().toISOString(),
          accountabilityLog: [],
          clientActivityLogs: [],
          deletedServiceEntries: [entry],
        };

        // Sync deletion to Supabase
        await supabaseService.softDeleteCustomer(id, entry);

        set((state) => ({
          serviceCustomerEntries: state.serviceCustomerEntries.filter((e) => e.id !== id),
          recycledData: [recycleLog, ...state.recycledData],
        }));
      },
      updateServiceCustomerEntry: (id, entry) =>
        set((state) => ({
          serviceCustomerEntries: state.serviceCustomerEntries.map((e) =>
            e.id === id ? { ...e, ...entry } : e
          ),
        })),

      fetchUsers: async () => {
        try {
          set({ isFetching: true });
          const users = await supabaseService.getUsers();
          set({ isFetching: false });
          
          if (users && users.length > 0) {
            const fetchedReps: Rep[] = users
              .filter((u: any) => String(u.type || '').toLowerCase() === 'agent' && String(u.role || '').toLowerCase() !== 'recycled')
              .map((u: any) => ({
                id: String(u.id || ''),
                name: String(u.name || ''),
                role: (String(u.role || 'sales').toLowerCase() || 'sales') as RepRole,
                team: String(u.team || 'Sales'),
                password: String(u.password || ''),
                avatar: u.avatar_url || u.avatar
              }));

            const recycledUsers = users.filter((u: any) => String(u.role || '').toLowerCase() === 'recycled');
            const databaseRecycledLogs: RecycledData[] = recycledUsers.map((u: any) => ({
              id: u.id,
              repId: u.id,
              repName: u.name,
              deletedAt: new Date().toISOString(),
              recycledRep: {
                id: u.id,
                name: u.name,
                role: 'sales',
                team: u.team || 'Sales',
                password: u.password || 'password',
                avatar: u.avatar_url || u.avatar
              },
              accountabilityLog: [],
              clientActivityLogs: []
            }));

            const fetchedAdmins: AdminUser[] = users
              .filter((u: any) => String(u.type || '').toLowerCase() === 'admin')
              .map((u: any) => ({
                id: String(u.id || ''),
                username: String(u.username || ''),
                password: String(u.password || ''),
                name: String(u.name || ''),
                avatar: u.avatar_url || u.avatar
              }));

            const newRepPhotos: Record<string, string> = {};
            fetchedReps.forEach(r => {
              if (r.avatar) newRepPhotos[r.id] = r.avatar;
            });

            // CRITICAL: always keep the hardcoded admin-root fallback if Supabase has no admin rows
            const DEFAULT_ADMIN = { id: "admin-root", username: "admin", password: "admin", name: "Master Admin" };
            const mergedAdmins: AdminUser[] = fetchedAdmins.length > 0
              ? fetchedAdmins
              : [DEFAULT_ADMIN];

            // Always ensure admin-root exists in the merged list (don't wipe it)
            const hasAdminRoot = mergedAdmins.some(a => a.id === 'admin-root');
            const finalAdmins = hasAdminRoot ? mergedAdmins : [DEFAULT_ADMIN, ...mergedAdmins];

            let newAdminAvatar = null;
            const currentUserId = get().user?.id;
            if (currentUserId) {
              const admin = finalAdmins.find(a => a.id === currentUserId);
              if (admin && (admin as any).avatar) newAdminAvatar = (admin as any).avatar;
            } else {
              const master = finalAdmins.find(a => a.id === 'admin-root');
              if (master && (master as any).avatar) newAdminAvatar = (master as any).avatar;
            }

            set((state) => {
              const existingRecycled = state.recycledData.filter(d => !databaseRecycledLogs.some(dbLog => dbLog.repId === d.repId));
              const mergedRecycled = [...existingRecycled, ...databaseRecycledLogs];
              return { 
                reps: fetchedReps, 
                admins: finalAdmins,
                repPhotos: { ...state.repPhotos, ...newRepPhotos },
                adminAvatar: newAdminAvatar || state.adminAvatar,
                recycledData: mergedRecycled
              };
            });
          }
        } catch (err) {
          console.error('Failed to load users from Supabase:', err);
        } finally {
          set({ isFetching: false });
        }
      },

      // Fetch all metrics from Supabase and hydrate accountabilityLog
      fetchMetrics: async () => {
        try {
          set({ isFetching: true });
          const rows = await supabaseService.getMetrics();
          set({ isFetching: false });
          if (!rows || rows.length === 0) return;

          const newLog: Record<string, DailyMetrics[]> = {};
          const fetchedCustomMetrics: CustomMetric[] = [];
          let fetchedBaseSections: Record<string, string> | null = null;
          let fetchedBaseVisibility: Record<string, ("daily" | "weekly" | "monthly")[]> | null = null;
          let fetchedVisibility: Record<string, string[]> | null = null;

          rows.forEach((row: any) => {
            // Handle Global Settings
            if (row.repId === 'system' && row.date === 'global') {
              if (row.type === 'Base Metric Sections') fetchedBaseSections = row.data as any;
              else if (row.type === 'Base Metric Visibility') fetchedBaseVisibility = row.data as any;
              else if (row.type === 'Leaderboard Column Visibility') fetchedVisibility = row.data as any;
              else if (row.type?.startsWith('Custom Metric Definition:')) {
                if (row.data && row.data.id && row.data.name) fetchedCustomMetrics.push(row.data as CustomMetric);
              }
            } else if (row.type === 'System Config' && row.repId === 'admin') {
              if (row.data && row.data.leaderboardVisibility) {
                fetchedVisibility = row.data.leaderboardVisibility;
              }
            }

            // Handle Custom Metric Definitions (legacy fallback)
            if (row.type?.startsWith('Custom Metric Definition:')) {
              if (row.data && row.data.id && row.data.name) fetchedCustomMetrics.push(row.data as CustomMetric);
            }

            // Only process Daily Accountability rows for accountabilityLog hydration
            if (row.type !== 'Daily Accountability') return;
            const repId = String(row.repId);
            if (!repId) return;

            // Build a DailyMetrics object from the flat row
            const entry: DailyMetrics = {
              id: row.id || `${repId}-${row.date}-cloud`,
              repId,
              date: row.date || '',
              checkpoint: row.checkpoint || 'eod',
              dials: Number(row.dials) || 0,
              contacts: Number(row.contacts) || 0,
              talkTimeMinutes: Number(row.talkTimeMinutes) || 0,
              leads: Number(row.leads) || 0,
              quotes: Number(row.quotes) || 0,
              binds: Number(row.binds) || 0,
              premium: Number(row.premium) || 0,
              endorsements: Number(row.endorsements) || 0,
              retention: Number(row.retention) || 0,
              crossSells: Number(row.crossSells) || 0,
              appointments: Number(row.appointments) || 0,
              shows: Number(row.shows) || 0,
              itemsPerPolicy: Number(row.itemsPerPolicy) || 0,
              saves: Number(row.saves) || 0,
              transfers: Number(row.transfers) || 0,
              ricochetCalls: Number(row.ricochetCalls) || 0,
              ricochetTalkTime: Number(row.ricochetTalkTime) || 0,
              ringCentralCalls: Number(row.ringCentralCalls) || 0,
              ringCentralTalkTime: Number(row.ringCentralTalkTime) || 0,
              telemarketerTransfers: Number(row.telemarketerTransfers) || 0,
              allstateItemsSold: Number(row.allstateItemsSold) || 0,
              allstatePoliciesBound: Number(row.allstatePoliciesBound) || 0,
              quotedHouseholds: Number(row.quotedHouseholds) || 0,
              allstateLobQuoted: Number(row.allstateLobQuoted) || 0,
              ivantageLinesQuoted: Number(row.ivantageLinesQuoted) || 0,
              splQuoted: Number(row.splQuoted) || 0,
              splItems: Number(row.splItems) || 0,
              proactiveReferrals: Number(row.proactiveReferrals) || 0,
              pivots: Number(row.pivots) || 0,
              onboarding: Number(row.onboarding) || 0,
              customerSaves: Number(row.customerSaves) || 0,
              policyReviews: Number(row.policyReviews) || 0,
              renewalReviews: Number(row.renewalReviews) || 0,
              inboundCalls: Number(row.inboundCalls) || 0,
              outboundCalls: Number(row.outboundCalls) || 0,
              emailsResolved: Number(row.emailsResolved) || 0,
              googleReviews: Number(row.googleReviews) || 0,
              lifeReferrals: Number(row.lifeReferrals) || 0,
              allstateQuotedHHs: Number(row.allstateQuotedHHs) || 0,
              neglectedTodos: Number(row.neglectedTodos) || 0,
              clientReferrals: Number(row.clientReferrals) || 0,
              googleReviewObtained: row.googleReviewObtained === 'TRUE' || row.googleReviewObtained === true,
              clientReferralReceived: row.clientReferralReceived === 'TRUE' || row.clientReferralReceived === true,
              lifeRetirementReferralMade: row.lifeRetirementReferralMade === 'TRUE' || row.lifeRetirementReferralMade === true,
              successDay: row.successDay === 'TRUE' || row.successDay === true,
              linesPerHousehold: Number(row.linesPerHousehold) || 0,
              cancelRewritePolicies: Number(row.cancelRewritePolicies) || 0,
              sgOppsCreated: Number(row.sgOppsCreated) || 0,
              sgLifeReferralsSent: Number(row.sgLifeReferralsSent) || 0,
              sgTotalQuotedHHs: Number(row.sgTotalQuotedHHs) || 0,
              sgCrossSellQuotedHHs: Number(row.sgCrossSellQuotedHHs) || 0,
              serviceTime: row.serviceTime || '0-30',
              workingTime: row.workingTime || '',
              daysHighlights: row.daysHighlights || '',
              notesForLeadership: row.notesForLeadership || '',
              comments: row.comments || '',
              submittedAt: row.submittedAt || undefined,
            };

            if (!newLog[repId]) newLog[repId] = [];
            // Deduplicate by date: keep the latest (last written wins)
            const existingIdx = newLog[repId].findIndex(e => e.date === entry.date);
            if (existingIdx !== -1) {
              newLog[repId][existingIdx] = entry;
            } else {
              newLog[repId].push(entry);
            }
          });

          if (fetchedCustomMetrics.length > 0) {
            const uniqueCustomMetricsMap = new Map<string, CustomMetric>();
            for (const cm of fetchedCustomMetrics) {
              if (cm && cm.id) {
                uniqueCustomMetricsMap.set(cm.id, cm);
              }
            }
            set({ customMetrics: Array.from(uniqueCustomMetricsMap.values()) });
          }

          if (fetchedBaseSections) {
            set({ baseMetricsSections: fetchedBaseSections });
          }

          if (fetchedBaseVisibility) {
            set({ baseMetricsVisibility: fetchedBaseVisibility });
          }

          // Merge with existing local log (newer entry wins by submittedAt)
          const currentLog = get().accountabilityLog;
          const mergedLog: Record<string, DailyMetrics[]> = { ...currentLog };
          
          for (const repId of Object.keys(newLog)) {
            const cloudEntries = newLog[repId];
            const localEntries = mergedLog[repId] || [];
            const merged = [...localEntries];

            for (const cloudEntry of cloudEntries) {
              const idx = merged.findIndex(e => e.date === cloudEntry.date);
              if (idx !== -1) {
                const localEntry = merged[idx];
                // Only overwrite if cloud entry has a newer submittedAt (or if local has none)
                const cloudTime = cloudEntry.submittedAt ? new Date(cloudEntry.submittedAt).getTime() : 0;
                const localTime = localEntry.submittedAt ? new Date(localEntry.submittedAt).getTime() : 0;
                
                if (cloudTime >= localTime) {
                  merged[idx] = cloudEntry;
                }
              } else {
                merged.push(cloudEntry);
              }
            }
            mergedLog[repId] = merged;
          }

          if (fetchedVisibility) {
            set({ accountabilityLog: mergedLog, leaderboardVisibility: fetchedVisibility });
          } else {
            set({ accountabilityLog: mergedLog });
          }
        } catch (err) {
          console.error('Error fetching metrics from Supabase:', err);
        } finally {
          set({ isFetching: false });
        }
      },

      fetchCustomers: async () => {
        try {
          set({ isFetching: true });
          const rows = await supabaseService.getCustomers();
          set({ isFetching: false });
          if (!rows || rows.length === 0) return;

          const newLogs: Record<string, ClientActivityLog[]> = {};
          for (const row of rows) {
            const repId = String(row['repId'] || row['Rep ID']);
            if (!repId) continue;

            const log: ClientActivityLog = {
              id: String(row['id'] || ''),
              repId,
              date: String(row['date'] || ''),
              clientName: String(row['clientName'] || ''),
              leadSource: String(row['leadSource'] || ''),
              dispositionType: String(row['dispositionType'] || ''),
              presentedOutcomeStatus: row['presentedOutcomeStatus'],
              notPresentedOutcomeStatus: row['notPresentedOutcomeStatus'],
              linesOfBusiness: String(row['linesOfBusiness'] || '').split(',').map(s => s.trim()).filter(Boolean),
              autoLimits: row['autoLimits'],
              timestamp: String(row['timestamp'] || ''),
              currentStatus: row['currentStatus'],
              statusUpdatedAt: row['statusUpdatedAt'],
              referredByAgentId: row['referredByAgentId'],
              isDeleted: (row as any).isDeleted
            } as any;

            if (!newLogs[repId]) newLogs[repId] = [];
            newLogs[repId].push(log);
          }

          // Merge with local logs
          const currentLogs = get().clientActivityLogs;
          const mergedLogs: Record<string, ClientActivityLog[]> = { ...currentLogs };
          for (const repId of Object.keys(newLogs)) {
            const cloudOnes = newLogs[repId];
            const localOnes = mergedLogs[repId] || [];
            
            // Sync logic: Update local entries with cloud data (including isDeleted status)
            const merged = [...localOnes];
            for (const c of cloudOnes) {
              const existingIdx = merged.findIndex(l => l.id === c.id);
              if (existingIdx !== -1) {
                merged[existingIdx] = c;
              } else {
                merged.push(c);
              }
            }
            
            // Finally filter out any that are marked isDeleted
            mergedLogs[repId] = merged.filter(l => !(l as any).isDeleted);
            // Sort by timestamp desc
            mergedLogs[repId].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          }

          // Update salesCustomerEntries (flat list for easier lookup in some components)
          const allSalesEntries: SalesCustomerEntry[] = [];
          for (const repId of Object.keys(mergedLogs)) {
            for (const log of mergedLogs[repId]) {
              allSalesEntries.push({
                id: log.id,
                repId: log.repId,
                date: log.date,
                clientName: log.clientName,
                email: log.email,
                phone: log.phone,
                leadSource: log.leadSource as any,
                priorCarrier: log.priorCarrier,
                status: log.currentStatus as any || "quoted",
                linesOfBusiness: log.linesOfBusiness,
                timestamp: log.timestamp,
                referredByAgentId: log.referredByAgentId
              });
            }
          }
          allSalesEntries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

          set({ clientActivityLogs: mergedLogs, salesCustomerEntries: allSalesEntries });
        } catch (err) {
          console.error('Error fetching customers:', err);
        } finally {
          set({ isFetching: false });
        }
      },

      fetchDeletedCustomers: async () => {
        try {
          if (get().user?.role !== 'admin') return;
          const rows = await supabaseService.getDeletedCustomers();
          if (!rows || rows.length === 0) return;

          set((state) => {
            const currentRecycled = [...state.recycledData];
            // Only process rows that ARE marked as deleted
            for (const row of rows.filter(r => (r as any).isDeleted)) {
              // Check if already in recycle bin by checking if any item contains this logId
              const alreadyExists = currentRecycled.some(item => 
                item.clientActivityLogs?.some(l => l.id === row.id) ||
                item.deletedSalesEntries?.some(e => e.id === row.id) ||
                item.deletedServiceEntries?.some(e => e.id === row.id)
              );

              if (!alreadyExists) {
                const recycleLog: RecycledData = {
                  id: `cloud-recycled-${row.id}`,
                  repId: row.repId,
                  repName: state.reps.find(r => r.id === row.repId)?.name || "Unknown",
                  deletedAt: row.timestamp || new Date().toISOString(),
                  accountabilityLog: [],
                  clientActivityLogs: [row as any],
                  deletedSalesEntries: row.status ? [row as any] : []
                };
                currentRecycled.push(recycleLog);
              }
            }
            return { recycledData: currentRecycled };
          });
        } catch (err) {
          console.error('Error fetching deleted customers:', err);
        }
      },

      fetchAllData: async () => {
        await Promise.all([
          get().fetchUsers(),
          get().fetchMetrics(),
          get().fetchCustomers(),
          get().fetchDeletedCustomers()
        ]);
      },

      // Bulk-push all entries in an accountabilityLog snapshot to Supabase
      bulkRestoreMetrics: async (log: Record<string, DailyMetrics[]>) => {
        try {
          const flatMetrics = [];
          for (const repId of Object.keys(log)) {
            for (const m of log[repId]) {
              flatMetrics.push({ 
                repId, 
                date: m.date, 
                type: 'Daily Accountability', 
                data: m 
              });
            }
          }
          for (const m of flatMetrics) {
            await supabaseService.saveMetric(m);
          }
          set({ accountabilityLog: log });
        } catch (err) {
          console.error('Error during bulk restore:', err);
        }
      },

      syncMetric: async (metric) => {
        // We no longer use googleSheetsService, we use Supabase
        await supabaseService.saveMetric(metric);
      },

      subscribeToRealtime: () => {
        const metricsChannel = supabaseService.subscribeToMetrics((payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const row = payload.new;
            if (row.type === 'System Config' && row.rep_id === 'admin') {
              if (row.data && row.data.leaderboardVisibility) {
                set({ leaderboardVisibility: row.data.leaderboardVisibility });
              }
            } else if (row.type === 'Daily Accountability') {
              const repId = String(row.rep_id);
              const data = row.data;
              const entry: DailyMetrics = {
                ...data,
                id: row.id,
                repId,
                date: row.date,
                submittedAt: row.submitted_at
              };

              set((state) => {
                const currentLog = state.accountabilityLog[repId] || [];
                const existingIdx = currentLog.findIndex(e => e.date === entry.date);
                
                // Only update if newer or same time (avoid regressing to older data)
                if (existingIdx !== -1) {
                  const localEntry = currentLog[existingIdx];
                  const cloudTime = entry.submittedAt ? new Date(entry.submittedAt).getTime() : 0;
                  const localTime = localEntry.submittedAt ? new Date(localEntry.submittedAt).getTime() : 0;
                  if (cloudTime < localTime) return state; // Skip if local is newer
                  
                  const updated = [...currentLog];
                  updated[existingIdx] = entry;
                  return { accountabilityLog: { ...state.accountabilityLog, [repId]: updated } };
                } else {
                  return { accountabilityLog: { ...state.accountabilityLog, [repId]: [...currentLog, entry] } };
                }
              });
            }
          }
        });

        const customersChannel = supabaseService.subscribeToCustomers((payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const row = payload.new;
            const repId = String(row.rep_id);
            const data = row.data || {};
            
            if (data.isDeleted) {
              // Remove from state if it exists
              set((state) => {
                const currentLogs = state.clientActivityLogs[repId] || [];
                const updatedRepLogs = currentLogs.filter(l => l.id !== String(row.id));
                const updatedSales = state.salesCustomerEntries.filter(e => e.id !== String(row.id));
                
                return {
                  clientActivityLogs: { ...state.clientActivityLogs, [repId]: updatedRepLogs },
                  salesCustomerEntries: updatedSales
                };
              });
              return;
            }

            const log: ClientActivityLog = {
              ...data,
              id: String(row.id),
              repId,
              date: String(row.date),
              timestamp: String(row.timestamp)
            };

            set((state) => {
              const currentLogs = state.clientActivityLogs[repId] || [];
              const existingIdx = currentLogs.findIndex(l => l.id === log.id);
              let updatedRepLogs = [...currentLogs];
              
              if (existingIdx !== -1) {
                updatedRepLogs[existingIdx] = log;
              } else {
                updatedRepLogs = [log, ...currentLogs];
                updatedRepLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
              }

              const newEntry: SalesCustomerEntry = {
                id: log.id,
                repId: log.repId,
                date: log.date,
                clientName: log.clientName,
                email: log.email,
                phone: log.phone,
                leadSource: log.leadSource as any,
                priorCarrier: log.priorCarrier,
                status: log.currentStatus as any || "quoted",
                linesOfBusiness: log.linesOfBusiness,
                timestamp: log.timestamp,
                referredByAgentId: log.referredByAgentId
              };

              const currentSales = state.salesCustomerEntries;
              const sIdx = currentSales.findIndex(e => e.id === log.id);
              let updatedSales = [...currentSales];
              if (sIdx !== -1) {
                updatedSales[sIdx] = newEntry;
              } else {
                updatedSales = [newEntry, ...currentSales];
                updatedSales.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
              }

              return { 
                clientActivityLogs: { ...state.clientActivityLogs, [repId]: updatedRepLogs },
                salesCustomerEntries: updatedSales
              };
            });
          }
        });

        return () => {
          metricsChannel.unsubscribe();
          customersChannel.unsubscribe();
        };
      },
    }),

    {
      name: 'dwyer-compass-v10-storage',
      // Persist all state locally — metrics also saved to Google Sheets for cross-device sync
      // trainingDocuments excluded as it's large static data
      partialize: (state) => Object.fromEntries(
        Object.entries(state).filter(([key]) =>
          !['trainingDocuments'].includes(key)
        )
      ),
    }
  )
);
