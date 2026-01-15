export const AgentLog = {
  entries: [],

  log(type, message, data = null) {
    this.entries.push({ type, message, data, timestamp: new Date().toLocaleTimeString() });
    console.log(`[${type}] ${message}`, data || '');
  },

  clear() {
    this.entries = [];
  }
};
