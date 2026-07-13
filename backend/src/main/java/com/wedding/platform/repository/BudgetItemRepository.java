package com.wedding.platform.repository;

import com.wedding.platform.entity.BudgetItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BudgetItemRepository extends JpaRepository<BudgetItem, Long> {
    List<BudgetItem> findByWeddingId(Long weddingId);
    List<BudgetItem> findByWeddingIdAndCategory(Long weddingId, String category);
    List<BudgetItem> findByWeddingIdAndContributor(Long weddingId, String contributor);
}
