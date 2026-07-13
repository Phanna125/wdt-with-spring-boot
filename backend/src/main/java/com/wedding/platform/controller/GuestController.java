package com.wedding.platform.controller;

import com.wedding.platform.entity.Guest;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/weddings/{weddingId}/guests")
public class GuestController {

    private final WeddingService weddingService;

    public GuestController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    @PostMapping
    public ResponseEntity<Guest> createGuest(@PathVariable Long weddingId, @RequestBody Guest guest) {
        guest.setWeddingId(weddingId);
        return ResponseEntity.ok(weddingService.createGuest(guest));
    }

    @GetMapping
    public ResponseEntity<List<Guest>> getGuests(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getGuestsByWedding(weddingId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Guest> getGuest(@PathVariable Long weddingId, @PathVariable Long id) {
        return ResponseEntity.ok(weddingService.getGuest(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Guest> updateGuest(@PathVariable Long weddingId, @PathVariable Long id,
                                              @RequestBody Guest guest) {
        return ResponseEntity.ok(weddingService.updateGuest(id, guest));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGuest(@PathVariable Long weddingId, @PathVariable Long id) {
        weddingService.deleteGuest(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/events")
    public ResponseEntity<Void> assignEvents(@PathVariable Long weddingId, @PathVariable Long id,
                                              @RequestBody Map<String, List<Long>> body) {
        weddingService.assignGuestToEvents(id, body.get("eventIds"));
        return ResponseEntity.ok().build();
    }
}
