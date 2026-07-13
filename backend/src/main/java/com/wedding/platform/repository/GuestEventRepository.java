package com.wedding.platform.repository;

import com.wedding.platform.entity.GuestEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GuestEventRepository extends JpaRepository<GuestEvent, Long> {
    List<GuestEvent> findByGuestId(Long guestId);
    List<GuestEvent> findByEventId(Long eventId);
    void deleteByGuestId(Long guestId);
    void deleteByEventId(Long eventId);
}
