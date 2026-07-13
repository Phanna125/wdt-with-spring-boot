import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set) => ({
  user: api.getUser(),
  isAuthenticated: api.isAuthenticated(),

  login: async (email, password) => {
    const data = await api.login(email, password);
    set({ user: data, isAuthenticated: true });
    return data;
  },

  register: async (email, password, fullName) => {
    const data = await api.register(email, password, fullName);
    set({ user: data, isAuthenticated: true });
    return data;
  },

  logout: () => {
    api.logout();
    set({ user: null, isAuthenticated: false });
  },
}));

export const useWeddingStore = create((set, get) => ({
  weddings: [],
  currentWedding: null,
  stats: null,
  guests: [],
  events: [],
  budgetItems: [],
  seatingTables: [],
  announcements: [],
  paymentQrCodes: [],
  audioGuestbook: [],
  mediaUploads: [],
  loading: false,
  error: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Weddings
  fetchWeddings: async () => {
    set({ loading: true });
    try {
      const weddings = await api.getWeddings();
      set({ weddings, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  fetchWedding: async (id) => {
    set({ loading: true });
    try {
      const wedding = await api.getWedding(id);
      set({ currentWedding: wedding, loading: false });
      return wedding;
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  createWedding: async (wedding) => {
    const created = await api.createWedding(wedding);
    set((state) => ({ weddings: [...state.weddings, created] }));
    return created;
  },

  // Stats
  fetchStats: async (weddingId) => {
    try {
      const stats = await api.getDashboardStats(weddingId);
      set({ stats });
      return stats;
    } catch (error) {
      set({ error: error.message });
    }
  },

  // Guests
  fetchGuests: async (weddingId) => {
    const guests = await api.getGuests(weddingId);
    set({ guests });
    return guests;
  },

  createGuest: async (weddingId, guest) => {
    const created = await api.createGuest(weddingId, guest);
    set((state) => ({ guests: [...state.guests, created] }));
    return created;
  },

  updateGuest: async (weddingId, guestId, guest) => {
    const updated = await api.updateGuest(weddingId, guestId, guest);
    set((state) => ({
      guests: state.guests.map((g) => (g.id === guestId ? updated : g)),
    }));
    return updated;
  },

  deleteGuest: async (weddingId, guestId) => {
    await api.deleteGuest(weddingId, guestId);
    set((state) => ({
      guests: state.guests.filter((g) => g.id !== guestId),
    }));
  },

  // Events
  fetchEvents: async (weddingId) => {
    const events = await api.getEvents(weddingId);
    set({ events });
    return events;
  },

  createEvent: async (weddingId, event) => {
    const created = await api.createEvent(weddingId, event);
    set((state) => ({ events: [...state.events, created] }));
    return created;
  },

  updateEvent: async (weddingId, eventId, event) => {
    const updated = await api.updateEvent(weddingId, eventId, event);
    set((state) => ({
      events: state.events.map((e) => (e.id === eventId ? updated : e)),
    }));
    return updated;
  },

  deleteEvent: async (weddingId, eventId) => {
    await api.deleteEvent(weddingId, eventId);
    set((state) => ({
      events: state.events.filter((e) => e.id !== eventId),
    }));
  },

  // Budget
  fetchBudgetItems: async (weddingId) => {
    const budgetItems = await api.getBudgetItems(weddingId);
    set({ budgetItems });
    return budgetItems;
  },

  createBudgetItem: async (weddingId, item) => {
    const created = await api.createBudgetItem(weddingId, item);
    set((state) => ({ budgetItems: [...state.budgetItems, created] }));
    return created;
  },

  updateBudgetItem: async (weddingId, itemId, item) => {
    const updated = await api.updateBudgetItem(weddingId, itemId, item);
    set((state) => ({
      budgetItems: state.budgetItems.map((b) => (b.id === itemId ? updated : b)),
    }));
    return updated;
  },

  deleteBudgetItem: async (weddingId, itemId) => {
    await api.deleteBudgetItem(weddingId, itemId);
    set((state) => ({
      budgetItems: state.budgetItems.filter((b) => b.id !== itemId),
    }));
  },

  // Seating
  fetchSeatingTables: async (weddingId) => {
    const seatingTables = await api.getSeatingTables(weddingId);
    set({ seatingTables });
    return seatingTables;
  },

  createSeatingTable: async (weddingId, table) => {
    const created = await api.createSeatingTable(weddingId, table);
    set((state) => ({ seatingTables: [...state.seatingTables, created] }));
    return created;
  },

  updateSeatingTable: async (weddingId, tableId, table) => {
    const updated = await api.updateSeatingTable(weddingId, tableId, table);
    set((state) => ({
      seatingTables: state.seatingTables.map((t) => (t.id === tableId ? updated : t)),
    }));
    return updated;
  },

  deleteSeatingTable: async (weddingId, tableId) => {
    await api.deleteSeatingTable(weddingId, tableId);
    set((state) => ({
      seatingTables: state.seatingTables.filter((t) => t.id !== tableId),
    }));
  },

  // Announcements
  fetchAnnouncements: async (weddingId) => {
    const announcements = await api.getAnnouncements(weddingId);
    set({ announcements });
    return announcements;
  },

  createAnnouncement: async (weddingId, announcement) => {
    const created = await api.createAnnouncement(weddingId, announcement);
    set((state) => ({ announcements: [created, ...state.announcements] }));
    return created;
  },

  deleteAnnouncement: async (weddingId, announcementId) => {
    await api.deleteAnnouncement(weddingId, announcementId);
    set((state) => ({
      announcements: state.announcements.filter((a) => a.id !== announcementId),
    }));
  },

  // Payment QR
  fetchPaymentQrCodes: async (weddingId) => {
    const paymentQrCodes = await api.getPaymentQrCodes(weddingId);
    set({ paymentQrCodes });
    return paymentQrCodes;
  },

  createPaymentQrCode: async (weddingId, qrCode) => {
    const created = await api.createPaymentQrCode(weddingId, qrCode);
    set((state) => ({ paymentQrCodes: [...state.paymentQrCodes, created] }));
    return created;
  },

  // Audio & Media
  fetchAudioGuestbook: async (weddingId) => {
    const audioGuestbook = await api.getAudioGuestbook(weddingId);
    set({ audioGuestbook });
  },

  fetchMediaUploads: async (weddingId) => {
    const mediaUploads = await api.getMediaUploads(weddingId);
    set({ mediaUploads });
  },
}));
