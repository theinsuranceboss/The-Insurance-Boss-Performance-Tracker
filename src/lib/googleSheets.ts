// Google Sheets Web App URL — update this if you redeploy the Apps Script
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwPc4VCG7wzmvmAMFisnQe8HgV2qsBI-wdTOkVnotR_IVEMUDY3_SJvHupAKspwBxYP2g/exec';

export const googleSheetsService = {
  // Fetch all users from the Onboardingapp Data sheet
  async getUsers() {
    try {
      const response = await fetch(`${WEB_APP_URL}?action=getUsers`);
      if (!response.ok) throw new Error('Network response was not ok');
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('API returned non-JSON response. Check if script permissions are set to "Anyone":', text.substring(0, 200));
        return [];
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  },

  // Fetch all metrics from the Agent metrics sheet (cloud sync)
  async getMetrics() {
    try {
      const response = await fetch(`${WEB_APP_URL}?action=getMetrics`);
      if (!response.ok) throw new Error('Network response not ok');
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('API returned non-JSON response. Check permissions:', text.substring(0, 100));
        return [];
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
      return [];
    }
  },

  // Add a new user (agent or admin) to the sheet
  async saveUser(user: {
    id: string;
    name: string;
    role: string;
    team: string;
    username: string;
    password?: string;
    type: 'Admin' | 'Agent';
  }) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'saveUser', user }),
      });
      if (!response.ok) throw new Error('Failed to save user');
      return await response.json();
    } catch (error) {
      console.error('Error saving user to Google Sheets:', error);
      return { success: false };
    }
  },

  // Update specific fields for an existing user (e.g., password changes)
  async updateUser(userId: string, updates: Record<string, string | number | boolean>) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'updateUser', userId, updates }),
      });
      if (!response.ok) throw new Error('Failed to update user');
      return await response.json();
    } catch (error) {
      console.error('Error updating user in Google Sheets:', error);
      return { success: false };
    }
  },

  // Save a full DailyMetrics entry to the Agent metrics sheet (all fields as flat columns)
  async saveMetric(metric: {
    repId: string;
    date: string;
    type: string;
    data: Record<string, unknown>;
  }) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'saveMetric', metric }),
      });
      if (!response.ok) throw new Error('Failed to save metric');
      return await response.json();
    } catch (error) {
      console.error('Error saving metric to Google Sheets:', error);
      return { success: false };
    }
  },

  // Bulk-save multiple metrics at once (used by Restore Metrics feature)
  async bulkSaveMetrics(metrics: Array<{
    repId: string;
    date: string;
    type: string;
    data: Record<string, unknown>;
  }>) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'bulkSaveMetrics', metrics }),
      });
      if (!response.ok) throw new Error('Failed to bulk save metrics');
      return await response.json();
    } catch (error) {
      console.error('Error bulk-saving metrics to Google Sheets:', error);
      return { success: false };
    }
  },

  // Save a customer / client-activity-log entry to the Customers sheet
  async saveCustomer(customer: Record<string, unknown>) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'saveCustomer', customer }),
      });
      if (!response.ok) throw new Error('Failed to save customer');
      return await response.json();
    } catch (error) {
      console.error('Error saving customer to Google Sheets:', error);
      return { success: false };
    }
  },

  // Bulk-save multiple customer entries (e.g., on restore)
  async bulkSaveCustomers(customers: Record<string, unknown>[]) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'bulkSaveCustomers', customers }),
      });
      if (!response.ok) throw new Error('Failed to bulk save customers');
      return await response.json();
    } catch (error) {
      console.error('Error bulk-saving customers to Google Sheets:', error);
      return { success: false };
    }
  },

  // Save a client referral to the Client Referrals sheet
  async saveClientReferral(referral: Record<string, unknown>) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'saveClientReferral', referral }),
      });
      if (!response.ok) throw new Error('Failed to save client referral');
      return await response.json();
    } catch (error) {
      console.error('Error saving client referral to Google Sheets:', error);
      return { success: false };
    }
  },

  // Fetch all customers from the Customers sheet
  async getCustomers() {
    try {
      const response = await fetch(`${WEB_APP_URL}?action=getCustomers`);
      if (!response.ok) throw new Error('Network response not ok');
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('API returned non-JSON. Check permissions:', text.substring(0, 100));
        return [];
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      return [];
    }
  },

  // Fetch all client referrals from the Client Referrals sheet
  async getClientReferrals() {
    try {
      const response = await fetch(`${WEB_APP_URL}?action=getClientReferrals`);
      if (!response.ok) throw new Error('Failed to fetch client referrals');
      return await response.json();
    } catch (error) {
      console.error('Error fetching client referrals from Google Sheets:', error);
      return [];
    }
  },

  // Fetch knowledge base from Google Drive folders for the chatbot
  async getKnowledgeBase() {
    try {
      const response = await fetch(`${WEB_APP_URL}?action=getKnowledgeBase`);
      if (!response.ok) throw new Error('Failed to fetch knowledge base');
      return await response.json();
    } catch (error) {
      console.error('Error fetching knowledge base:', error);
      return null;
    }
  },

  // Upload an avatar base64 string to Google Drive
  async uploadAvatar(userId: string, dataUrl: string | null, fileName?: string) {
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'uploadAvatar', userId, dataUrl, fileName }),
      });
      if (!response.ok) throw new Error('Failed to upload avatar');
      return await response.json();
    } catch (error) {
      console.error('Error uploading avatar to Google Drive:', error);
      return { success: false, url: '' };
    }
  },
};
