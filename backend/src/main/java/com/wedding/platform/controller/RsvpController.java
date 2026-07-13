package com.wedding.platform.controller;

import com.wedding.platform.dto.GuestPortalData;
import com.wedding.platform.dto.RsvpRequest;
import com.wedding.platform.entity.Rsvp;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Public RSVP controller — no authentication required.
 * Guests access via their unique token: /api/rsvp/{token}
 */
@RestController
@RequestMapping("/api/rsvp")
public class RsvpController {

    private final WeddingService weddingService;

    public RsvpController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    /**
     * Get all guest portal data for a specific access token.
     * This powers the entire guest-facing experience.
     */
    @GetMapping("/{token}")
    public ResponseEntity<GuestPortalData> getGuestPortal(@PathVariable String token) {
        return ResponseEntity.ok(weddingService.getGuestPortalData(token));
    }

    /**
     * Submit RSVP responses for multiple events at once.
     */
    @PostMapping("/{token}")
    public ResponseEntity<List<Rsvp>> submitRsvp(@PathVariable String token,
                                                  @RequestBody RsvpRequest request) {
        return ResponseEntity.ok(weddingService.submitRsvp(token, request));
    }
}
