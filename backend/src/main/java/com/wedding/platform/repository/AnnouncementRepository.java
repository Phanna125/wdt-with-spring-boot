package com.wedding.platform.repository;

import com.wedding.platform.entity.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findByWeddingIdOrderByCreatedAtDesc(Long weddingId);
    List<Announcement> findByWeddingIdAndIsPinnedTrue(Long weddingId);
}
