package com.wedding.platform.controller;

import com.wedding.platform.entity.BudgetItem;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/weddings/{weddingId}/budget")
public class BudgetController {

    private final WeddingService weddingService;

    public BudgetController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    @PostMapping
    public ResponseEntity<BudgetItem> createBudgetItem(@PathVariable Long weddingId,
                                                        @RequestBody BudgetItem item) {
        item.setWeddingId(weddingId);
        return ResponseEntity.ok(weddingService.createBudgetItem(item));
    }

    @GetMapping
    public ResponseEntity<List<BudgetItem>> getBudgetItems(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getBudgetItems(weddingId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BudgetItem> updateBudgetItem(@PathVariable Long weddingId,
                                                        @PathVariable Long id,
                                                        @RequestBody BudgetItem item) {
        return ResponseEntity.ok(weddingService.updateBudgetItem(id, item));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudgetItem(@PathVariable Long weddingId, @PathVariable Long id) {
        weddingService.deleteBudgetItem(id);
        return ResponseEntity.noContent().build();
    }
}
