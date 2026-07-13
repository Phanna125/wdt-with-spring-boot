package com.wedding.platform.controller;

import com.wedding.platform.entity.SeatingTable;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/weddings/{weddingId}/seating")
public class SeatingController {

    private final WeddingService weddingService;

    public SeatingController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    @PostMapping
    public ResponseEntity<SeatingTable> createTable(@PathVariable Long weddingId,
                                                     @RequestBody SeatingTable table) {
        table.setWeddingId(weddingId);
        return ResponseEntity.ok(weddingService.createSeatingTable(table));
    }

    @GetMapping
    public ResponseEntity<List<SeatingTable>> getTables(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getSeatingTables(weddingId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SeatingTable> updateTable(@PathVariable Long weddingId,
                                                     @PathVariable Long id,
                                                     @RequestBody SeatingTable table) {
        return ResponseEntity.ok(weddingService.updateSeatingTable(id, table));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTable(@PathVariable Long weddingId, @PathVariable Long id) {
        weddingService.deleteSeatingTable(id);
        return ResponseEntity.noContent().build();
    }
}
