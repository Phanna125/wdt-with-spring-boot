package com.wedding.platform.repository;

import com.wedding.platform.entity.SeatingTable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SeatingTableRepository extends JpaRepository<SeatingTable, Long> {
    List<SeatingTable> findByWeddingId(Long weddingId);
}
