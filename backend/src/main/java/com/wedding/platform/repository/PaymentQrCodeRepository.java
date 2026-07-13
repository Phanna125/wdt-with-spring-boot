package com.wedding.platform.repository;

import com.wedding.platform.entity.PaymentQrCode;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaymentQrCodeRepository extends JpaRepository<PaymentQrCode, Long> {
    List<PaymentQrCode> findByWeddingId(Long weddingId);
}
