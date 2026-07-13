package com.wedding.platform.controller;

import com.wedding.platform.dto.DashboardStats;
import com.wedding.platform.entity.User;
import com.wedding.platform.entity.Wedding;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/weddings")
public class WeddingController {

    private final WeddingService weddingService;

    public WeddingController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    @PostMapping
    public ResponseEntity<Wedding> createWedding(@AuthenticationPrincipal User user,
                                                  @RequestBody Wedding wedding) {
        wedding.setUserId(user.getId());
        return ResponseEntity.ok(weddingService.createWedding(wedding));
    }

    @GetMapping
    public ResponseEntity<List<Wedding>> getMyWeddings(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(weddingService.getWeddingsByUser(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Wedding> getWedding(@PathVariable Long id) {
        return ResponseEntity.ok(weddingService.getWedding(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Wedding> updateWedding(@PathVariable Long id, @RequestBody Wedding wedding) {
        return ResponseEntity.ok(weddingService.updateWedding(id, wedding));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWedding(@PathVariable Long id) {
        weddingService.deleteWedding(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/stats")
    public ResponseEntity<DashboardStats> getDashboardStats(@PathVariable Long id) {
        return ResponseEntity.ok(weddingService.getDashboardStats(id));
    }
}
