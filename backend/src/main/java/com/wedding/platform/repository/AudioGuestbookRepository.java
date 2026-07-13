package com.wedding.platform.repository;

import com.wedding.platform.entity.AudioGuestbook;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AudioGuestbookRepository extends JpaRepository<AudioGuestbook, Long> {
    List<AudioGuestbook> findByWeddingIdOrderByCreatedAtDesc(Long weddingId);
}
