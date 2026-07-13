const API_BASE = '/api';

class ApiService {
  constructor() {
    this.baseUrl = API_BASE;
  }

  getToken() {
    return localStorage.getItem('wedding_token');
  }

  setToken(token) {
    localStorage.setItem('wedding_token', token);
  }

  clearToken() {
    localStorage.removeItem('wedding_token');
    localStorage.removeItem('wedding_user');
  }

  async request(path, options = {}) {
    const url = `${this.baseUrl}${path}`;
    const headers = {
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      this.clearToken();
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    if (response.status === 204) {
      return null;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  }

  // ==================== Auth ====================
  async register(email, password, fullName) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    });
    this.setToken(data.token);
    localStorage.setItem('wedding_user', JSON.stringify(data));
    return data;
  }

  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    localStorage.setItem('wedding_user', JSON.stringify(data));
    return data;
  }

  logout() {
    this.clearToken();
    window.location.href = '/login';
  }

  getUser() {
    const user = localStorage.getItem('wedding_user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated() {
    return !!this.getToken();
  }

  // ==================== Weddings ====================
  async getWeddings() {
    return this.request('/weddings');
  }

  async getWedding(id) {
    return this.request(`/weddings/${id}`);
  }

  async createWedding(wedding) {
    return this.request('/weddings', {
      method: 'POST',
      body: JSON.stringify(wedding),
    });
  }

  async updateWedding(id, wedding) {
    return this.request(`/weddings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(wedding),
    });
  }

  async deleteWedding(id) {
    return this.request(`/weddings/${id}`, { method: 'DELETE' });
  }

  async getDashboardStats(weddingId) {
    return this.request(`/weddings/${weddingId}/stats`);
  }

  // ==================== Guests ====================
  async getGuests(weddingId) {
    return this.request(`/weddings/${weddingId}/guests`);
  }

  async createGuest(weddingId, guest) {
    return this.request(`/weddings/${weddingId}/guests`, {
      method: 'POST',
      body: JSON.stringify(guest),
    });
  }

  async updateGuest(weddingId, guestId, guest) {
    return this.request(`/weddings/${weddingId}/guests/${guestId}`, {
      method: 'PUT',
      body: JSON.stringify(guest),
    });
  }

  async deleteGuest(weddingId, guestId) {
    return this.request(`/weddings/${weddingId}/guests/${guestId}`, { method: 'DELETE' });
  }

  async assignGuestEvents(weddingId, guestId, eventIds) {
    return this.request(`/weddings/${weddingId}/guests/${guestId}/events`, {
      method: 'POST',
      body: JSON.stringify({ eventIds }),
    });
  }

  // ==================== Events ====================
  async getEvents(weddingId) {
    return this.request(`/weddings/${weddingId}/events`);
  }

  async createEvent(weddingId, event) {
    return this.request(`/weddings/${weddingId}/events`, {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }

  async updateEvent(weddingId, eventId, event) {
    return this.request(`/weddings/${weddingId}/events/${eventId}`, {
      method: 'PUT',
      body: JSON.stringify(event),
    });
  }

  async deleteEvent(weddingId, eventId) {
    return this.request(`/weddings/${weddingId}/events/${eventId}`, { method: 'DELETE' });
  }

  // ==================== RSVP (Public) ====================
  async getGuestPortal(token) {
    return this.request(`/rsvp/${token}`);
  }

  async submitRsvp(token, rsvpData) {
    return this.request(`/rsvp/${token}`, {
      method: 'POST',
      body: JSON.stringify(rsvpData),
    });
  }

  // ==================== Budget ====================
  async getBudgetItems(weddingId) {
    return this.request(`/weddings/${weddingId}/budget`);
  }

  async createBudgetItem(weddingId, item) {
    return this.request(`/weddings/${weddingId}/budget`, {
      method: 'POST',
      body: JSON.stringify(item),
    });
  }

  async updateBudgetItem(weddingId, itemId, item) {
    return this.request(`/weddings/${weddingId}/budget/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    });
  }

  async deleteBudgetItem(weddingId, itemId) {
    return this.request(`/weddings/${weddingId}/budget/${itemId}`, { method: 'DELETE' });
  }

  // ==================== Seating ====================
  async getSeatingTables(weddingId) {
    return this.request(`/weddings/${weddingId}/seating`);
  }

  async createSeatingTable(weddingId, table) {
    return this.request(`/weddings/${weddingId}/seating`, {
      method: 'POST',
      body: JSON.stringify(table),
    });
  }

  async updateSeatingTable(weddingId, tableId, table) {
    return this.request(`/weddings/${weddingId}/seating/${tableId}`, {
      method: 'PUT',
      body: JSON.stringify(table),
    });
  }

  async deleteSeatingTable(weddingId, tableId) {
    return this.request(`/weddings/${weddingId}/seating/${tableId}`, { method: 'DELETE' });
  }

  // ==================== Media ====================
  async uploadAudio(weddingId, file, guestName, guestId, duration) {
    const formData = new FormData();
    formData.append('file', file);
    if (guestName) formData.append('guestName', guestName);
    if (guestId) formData.append('guestId', guestId);
    if (duration) formData.append('duration', duration);

    return this.request(`/weddings/${weddingId}/audio`, {
      method: 'POST',
      body: formData,
    });
  }

  async getAudioGuestbook(weddingId) {
    return this.request(`/weddings/${weddingId}/audio`);
  }

  async uploadMedia(weddingId, file, guestName, guestId, caption) {
    const formData = new FormData();
    formData.append('file', file);
    if (guestName) formData.append('guestName', guestName);
    if (guestId) formData.append('guestId', guestId);
    if (caption) formData.append('caption', caption);

    return this.request(`/weddings/${weddingId}/media`, {
      method: 'POST',
      body: formData,
    });
  }

  async getMediaUploads(weddingId) {
    return this.request(`/weddings/${weddingId}/media`);
  }

  // ==================== Announcements ====================
  async getAnnouncements(weddingId) {
    return this.request(`/weddings/${weddingId}/announcements`);
  }

  async createAnnouncement(weddingId, announcement) {
    return this.request(`/weddings/${weddingId}/announcements`, {
      method: 'POST',
      body: JSON.stringify(announcement),
    });
  }

  async deleteAnnouncement(weddingId, announcementId) {
    return this.request(`/weddings/${weddingId}/announcements/${announcementId}`, { method: 'DELETE' });
  }

  // ==================== Payment QR ====================
  async getPaymentQrCodes(weddingId) {
    return this.request(`/weddings/${weddingId}/payment-qr`);
  }

  async createPaymentQrCode(weddingId, qrCode) {
    return this.request(`/weddings/${weddingId}/payment-qr`, {
      method: 'POST',
      body: JSON.stringify(qrCode),
    });
  }

  async updatePaymentQrCode(weddingId, qrId, qrCode) {
    return this.request(`/weddings/${weddingId}/payment-qr/${qrId}`, {
      method: 'PUT',
      body: JSON.stringify(qrCode),
    });
  }

  async deletePaymentQrCode(weddingId, qrId) {
    return this.request(`/weddings/${weddingId}/payment-qr/${qrId}`, { method: 'DELETE' });
  }
}

const api = new ApiService();
export default api;
