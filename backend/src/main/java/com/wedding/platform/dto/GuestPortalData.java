package com.wedding.platform.dto;

import com.wedding.platform.entity.*;
import java.util.List;

/**
 * DTO for the public guest view - contains only what the guest needs to see
 * based on their unique access token (the "Grandma Filter").
 */
public class GuestPortalData {

    private Wedding wedding;
    private Guest guest;
    private List<Event> events; // Only events this guest is invited to
    private List<Rsvp> rsvps;
    private List<PaymentQrCode> paymentQrCodes;
    private List<Announcement> announcements;
    private List<SeatingTable> seatingTables;

    public Wedding getWedding() { return wedding; }
    public void setWedding(Wedding wedding) { this.wedding = wedding; }

    public Guest getGuest() { return guest; }
    public void setGuest(Guest guest) { this.guest = guest; }

    public List<Event> getEvents() { return events; }
    public void setEvents(List<Event> events) { this.events = events; }

    public List<Rsvp> getRsvps() { return rsvps; }
    public void setRsvps(List<Rsvp> rsvps) { this.rsvps = rsvps; }

    public List<PaymentQrCode> getPaymentQrCodes() { return paymentQrCodes; }
    public void setPaymentQrCodes(List<PaymentQrCode> paymentQrCodes) { this.paymentQrCodes = paymentQrCodes; }

    public List<Announcement> getAnnouncements() { return announcements; }
    public void setAnnouncements(List<Announcement> announcements) { this.announcements = announcements; }

    public List<SeatingTable> getSeatingTables() { return seatingTables; }
    public void setSeatingTables(List<SeatingTable> seatingTables) { this.seatingTables = seatingTables; }
}
