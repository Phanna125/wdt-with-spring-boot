package com.wedding.platform.repository;

import com.wedding.platform.entity.Rsvp;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RsvpRepository extends JpaRepository<Rsvp, Long> {
    List<Rsvp> findByGuestId(Long guestId);
    List<Rsvp> findByEventId(Long eventId);
    Optional<Rsvp> findByGuestIdAndEventId(Long guestId, Long eventId);
    long countByEventIdAndStatus(Long eventId, String status);
}
