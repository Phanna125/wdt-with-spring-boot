package com.wedding.platform.repository;

import com.wedding.platform.entity.MediaUpload;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MediaUploadRepository extends JpaRepository<MediaUpload, Long> {
    List<MediaUpload> findByWeddingIdOrderByCreatedAtDesc(Long weddingId);
    long countByWeddingId(Long weddingId);
}
