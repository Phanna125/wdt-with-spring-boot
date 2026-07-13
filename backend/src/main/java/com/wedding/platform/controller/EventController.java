package com.wedding.platform.controller;

import com.wedding.platform.entity.Event;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/weddings/{weddingId}/events")
public class EventController {

    private final WeddingService weddingService;

    public EventController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    @PostMapping
    public ResponseEntity<Event> createEvent(@PathVariable Long weddingId, @RequestBody Event event) {
        event.setWeddingId(weddingId);
        return ResponseEntity.ok(weddingService.createEvent(event));
    }

    @GetMapping
    public ResponseEntity<List<Event>> getEvents(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getEventsByWedding(weddingId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long weddingId, @PathVariable Long id,
                                              @RequestBody Event event) {
        return ResponseEntity.ok(weddingService.updateEvent(id, event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long weddingId, @PathVariable Long id) {
        weddingService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }
}
