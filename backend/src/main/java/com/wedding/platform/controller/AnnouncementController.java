package com.wedding.platform.controller;

import com.wedding.platform.entity.Announcement;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/weddings/{weddingId}/announcements")
public class AnnouncementController {

    private final WeddingService weddingService;

    public AnnouncementController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    @PostMapping
    public ResponseEntity<Announcement> create(@PathVariable Long weddingId,
                                                @RequestBody Announcement announcement) {
        announcement.setWeddingId(weddingId);
        return ResponseEntity.ok(weddingService.createAnnouncement(announcement));
    }

    @GetMapping
    public ResponseEntity<List<Announcement>> getAll(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getAnnouncements(weddingId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long weddingId, @PathVariable Long id) {
        weddingService.deleteAnnouncement(id);
        return ResponseEntity.noContent().build();
    }
}
