package com.wedding.platform.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "guest_events", uniqueConstraints = @UniqueConstraint(columnNames = {"guest_id", "event_id"}))
public class GuestEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "guest_id", nullable = false)
    private Long guestId;

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    public GuestEvent() {}

    public GuestEvent(Long guestId, Long eventId) {
        this.guestId = guestId;
        this.eventId = eventId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getGuestId() { return guestId; }
    public void setGuestId(Long guestId) { this.guestId = guestId; }

    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
}
