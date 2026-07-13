package com.wedding.platform.controller;

import com.wedding.platform.entity.PaymentQrCode;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/weddings/{weddingId}/payment-qr")
public class PaymentQrController {

    private final WeddingService weddingService;

    public PaymentQrController(WeddingService weddingService) {
        this.weddingService = weddingService;
    }

    @PostMapping
    public ResponseEntity<PaymentQrCode> create(@PathVariable Long weddingId,
                                                 @RequestBody PaymentQrCode qrCode) {
        qrCode.setWeddingId(weddingId);
        return ResponseEntity.ok(weddingService.createPaymentQrCode(qrCode));
    }

    @GetMapping
    public ResponseEntity<List<PaymentQrCode>> getAll(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getPaymentQrCodes(weddingId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PaymentQrCode> update(@PathVariable Long weddingId, @PathVariable Long id,
                                                 @RequestBody PaymentQrCode qrCode) {
        return ResponseEntity.ok(weddingService.updatePaymentQrCode(id, qrCode));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long weddingId, @PathVariable Long id) {
        weddingService.deletePaymentQrCode(id);
        return ResponseEntity.noContent().build();
    }
}
