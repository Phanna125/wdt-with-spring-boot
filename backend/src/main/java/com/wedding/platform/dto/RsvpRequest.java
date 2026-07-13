package com.wedding.platform.dto;

import java.util.List;
import java.util.Map;

public class RsvpRequest {

    private String guestName;
    private String dietaryRestrictions;
    private String notes;
    private List<EventRsvp> eventRsvps;

    public static class EventRsvp {
        private Long eventId;
        private String status; // ATTENDING, DECLINED
        private Integer plusOneCount;

        public Long getEventId() { return eventId; }
        public void setEventId(Long eventId) { this.eventId = eventId; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public Integer getPlusOneCount() { return plusOneCount; }
        public void setPlusOneCount(Integer plusOneCount) { this.plusOneCount = plusOneCount; }
    }

    public String getGuestName() { return guestName; }
    public void setGuestName(String guestName) { this.guestName = guestName; }

    public String getDietaryRestrictions() { return dietaryRestrictions; }
    public void setDietaryRestrictions(String dietaryRestrictions) { this.dietaryRestrictions = dietaryRestrictions; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public List<EventRsvp> getEventRsvps() { return eventRsvps; }
    public void setEventRsvps(List<EventRsvp> eventRsvps) { this.eventRsvps = eventRsvps; }
}
