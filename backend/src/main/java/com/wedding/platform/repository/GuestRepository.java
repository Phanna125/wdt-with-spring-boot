package com.wedding.platform.repository;

import com.wedding.platform.entity.Guest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GuestRepository extends JpaRepository<Guest, Long> {
    List<Guest> findByWeddingId(Long weddingId);
    Optional<Guest> findByAccessToken(String accessToken);
    List<Guest> findByWeddingIdAndGroupName(Long weddingId, String groupName);
    long countByWeddingId(Long weddingId);
}
