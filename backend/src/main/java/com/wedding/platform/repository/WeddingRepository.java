package com.wedding.platform.repository;

import com.wedding.platform.entity.Wedding;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WeddingRepository extends JpaRepository<Wedding, Long> {
    List<Wedding> findByUserId(Long userId);
}
