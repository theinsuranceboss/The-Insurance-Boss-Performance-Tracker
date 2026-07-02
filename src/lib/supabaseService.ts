import { supabase } from './supabaseClient';
import type { Rep, DailyMetrics, ClientActivityLog, AdminUser } from './types';

export const supabaseService = {
  // --- USERS / PROFILES ---
  async getUsers() {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*');
      
      if (error) throw error;
      
      // Map Supabase columns back to App types
      return data.map(u => ({
        ...u,
        avatar: u.avatar_url,
        // Match the lowercase keys expected by the store if they differ
      }));
    } catch (error) {
      console.error('Error fetching users from Supabase:', error);
      return [];
    }
  },

  async saveUser(user: any) {
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          name: user.name,
          role: user.role,
          team: user.team,
          username: user.username,
          password: user.password,
          type: user.type,
          avatar_url: user.avatar || user.avatar_url
        });
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error saving user to Supabase:', error);
      return { success: false };
    }
  },

  async updateUser(userId: string, updates: any) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error updating user in Supabase:', error);
      return { success: false };
    }
  },

  async deleteUserPermanently(userId: string) {
    try {
      await supabase.from('profiles').delete().eq('id', userId);
      await supabase.from('metrics').delete().eq('rep_id', userId);
      await supabase.from('customers').delete().eq('rep_id', userId);
      return { success: true };
    } catch (error) {
      console.error('Error permanently deleting user from Supabase:', error);
      return { success: false };
    }
  },

  // --- METRICS ---
  async getMetrics() {
    try {
      const { data, error } = await supabase
        .from('metrics')
        .select('*');
      
      if (error) throw error;
      
      // Flatten the data JSONB back into the format expected by the store
      return data.map(m => ({
        ...m.data,
        data: m.data,
        id: m.id,
        repId: m.rep_id,
        date: m.date,
        type: m.type,
        submittedAt: m.submitted_at
      }));
    } catch (error) {
      console.error('Error fetching metrics from Supabase:', error);
      return [];
    }
  },

  async saveMetric(metric: any) {
    try {
      const { error } = await supabase
        .from('metrics')
        .upsert({
          id: String(`${metric.repId}-${metric.date}-${metric.type}`),
          rep_id: String(metric.repId || ''),
          date: String(metric.date || ''),
          type: String(metric.type || ''),
          data: metric.data || metric,
          submitted_at: new Date().toISOString()
        }, { onConflict: 'id' });
      
      if (error) {
        console.error('Metric Save Error:', error);
        throw error;
      }
      return { success: true };
    } catch (error) {
      console.error('Error saving metric to Supabase:', error);
      return { success: false, error };
    }
  },

  async deleteMetricDefinitionPermanently(metricId: string) {
    try {
      const { error } = await supabase
        .from('metrics')
        .delete()
        .eq('type', `Custom Metric Definition: ${metricId}`);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error deleting metric definition from Supabase:', error);
      return { success: false, error };
    }
  },

  // --- CUSTOMERS ---
  async getCustomers() {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*');
      
      if (error) throw error;
      
      return data.map(c => ({
        ...c.data,
        id: c.id,
        repId: c.rep_id,
        date: c.date,
        timestamp: c.timestamp
      }));
    } catch (error) {
      console.error('Error fetching customers from Supabase:', error);
      return [];
    }
  },

  async getDeletedCustomers() {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*');
      
      if (error) throw error;
      
      return data.map(c => ({
        ...c.data,
        id: c.id,
        repId: c.rep_id,
        date: c.date,
        timestamp: c.timestamp
      }));
    } catch (error) {
      console.error('Error fetching deleted customers:', error);
      return [];
    }
  },

  async saveCustomer(customer: any) {
    try {
      const { error } = await supabase
        .from('customers')
        .upsert({
          id: String(customer.id),
          rep_id: String(customer.repId || ''),
          date: String(customer.date || ''),
          client_name: String(customer.clientName || ''),
          data: customer,
          timestamp: customer.timestamp || new Date().toISOString()
        }, { onConflict: 'id' });
      
      if (error) {
        console.error('Supabase Save Error:', error);
        throw error;
      }
      return { success: true };
    } catch (error) {
      console.error('Error saving customer to Supabase:', error);
      return { success: false, error };
    }
  },

  async softDeleteCustomer(id: string, customerData: any) {
    try {
      const { error } = await supabase
        .from('customers')
        .update({
          data: { ...customerData, isDeleted: true }
        })
        .eq('id', id);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error soft deleting customer:', error);
      return { success: false };
    }
  },

  async restoreCustomer(id: string, customerData: any) {
    try {
      const { error } = await supabase
        .from('customers')
        .update({
          data: { ...customerData, isDeleted: false }
        })
        .eq('id', id);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error restoring customer:', error);
      return { success: false };
    }
  },

  // --- AVATARS ---
  async uploadAvatar(userId: string, dataUrl: string | null) {
    // Supabase Storage could be used here, but for now we'll stick to the dataUrl string 
    // in the profiles table for 100% compatibility with current logic.
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: dataUrl })
        .eq('id', userId);
      
      if (error) throw error;
      return { success: true, url: dataUrl };
    } catch (error) {
      console.error('Error updating avatar in Supabase:', error);
      return { success: false, url: '' };
    }
  },

  async saveReferral(referral: any) {
    try {
      const { error } = await supabase
        .from('referrals')
        .upsert({
          id: String(referral.id),
          rep_id: String(referral.repId || ''),
          rep_name: String(referral.repName || ''),
          date: String(referral.date || ''),
          client_name: String(referral.clientName || ''),
          referred_to_agent_id: String(referral.referredToAgentId || ''),
          referred_to_agent_name: String(referral.referredToAgentName || ''),
          status: String(referral.status || ''),
          notes: String(referral.notes || ''),
          timestamp: new Date().toISOString()
        }, { onConflict: 'id' });
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error saving referral to Supabase:', error);
      return { success: false };
    }
  },
  
  // --- REAL-TIME ---
  subscribeToMetrics(callback: (payload: any) => void) {
    return supabase
      .channel('public:metrics')
      .on('postgres_changes', { event: '*', table: 'metrics', schema: 'public' }, callback)
      .subscribe();
  },

  subscribeToCustomers(callback: (payload: any) => void) {
    return supabase
      .channel('public:customers')
      .on('postgres_changes', { event: '*', table: 'customers', schema: 'public' }, callback)
      .subscribe();
  }
};
