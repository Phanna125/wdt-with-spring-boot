package com.wedding.platform.service;

import com.wedding.platform.dto.DashboardStats;
import com.wedding.platform.dto.GuestPortalData;
import com.wedding.platform.dto.RsvpRequest;
import com.wedding.platform.entity.*;
import com.wedding.platform.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class WeddingService {

    private final WeddingRepository weddingRepository;
    private final GuestRepository guestRepository;
    private final EventRepository eventRepository;
    private final GuestEventRepository guestEventRepository;
    private final RsvpRepository rsvpRepository;
    private final BudgetItemRepository budgetItemRepository;
    private final SeatingTableRepository seatingTableRepository;
    private final AudioGuestbookRepository audioGuestbookRepository;
    private final MediaUploadRepository mediaUploadRepository;
    private final AnnouncementRepository announcementRepository;
    private final PaymentQrCodeRepository paymentQrCodeRepository;

    public WeddingService(WeddingRepository weddingRepository, GuestRepository guestRepository,
                          EventRepository eventRepository, GuestEventRepository guestEventRepository,
                          RsvpRepository rsvpRepository, BudgetItemRepository budgetItemRepository,
                          SeatingTableRepository seatingTableRepository,
                          AudioGuestbookRepository audioGuestbookRepository,
                          MediaUploadRepository mediaUploadRepository,
                          AnnouncementRepository announcementRepository,
                          PaymentQrCodeRepository paymentQrCodeRepository) {
        this.weddingRepository = weddingRepository;
        this.guestRepository = guestRepository;
        this.eventRepository = eventRepository;
        this.guestEventRepository = guestEventRepository;
        this.rsvpRepository = rsvpRepository;
        this.budgetItemRepository = budgetItemRepository;
        this.seatingTableRepository = seatingTableRepository;
        this.audioGuestbookRepository = audioGuestbookRepository;
        this.mediaUploadRepository = mediaUploadRepository;
        this.announcementRepository = announcementRepository;
        this.paymentQrCodeRepository = paymentQrCodeRepository;
    }

    // ==================== Wedding CRUD ====================

    public Wedding createWedding(Wedding wedding) {
        return weddingRepository.save(wedding);
    }

    public Wedding getWedding(Long id) {
        return weddingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Wedding not found"));
    }

    public List<Wedding> getWeddingsByUser(Long userId) {
        return weddingRepository.findByUserId(userId);
    }

    public Wedding updateWedding(Long id, Wedding updated) {
        Wedding wedding = getWedding(id);
        wedding.setTitle(updated.getTitle());
        wedding.setWeddingDate(updated.getWeddingDate());
        wedding.setVenue(updated.getVenue());
        wedding.setDescription(updated.getDescription());
        wedding.setBudgetCap(updated.getBudgetCap());
        wedding.setCoverImageUrl(updated.getCoverImageUrl());
        wedding.setGroomName(updated.getGroomName());
        wedding.setBrideName(updated.getBrideName());
        wedding.setUpdatedAt(LocalDateTime.now());
        return weddingRepository.save(wedding);
    }

    public void deleteWedding(Long id) {
        weddingRepository.deleteById(id);
    }

    // ==================== Guest CRUD ====================

    public Guest createGuest(Guest guest) {
        if (guest.getAccessToken() == null || guest.getAccessToken().isEmpty()) {
            guest.setAccessToken(UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        }
        return guestRepository.save(guest);
    }

    public List<Guest> getGuestsByWedding(Long weddingId) {
        return guestRepository.findByWeddingId(weddingId);
    }

    public Guest getGuest(Long id) {
        return guestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Guest not found"));
    }

    public Guest updateGuest(Long id, Guest updated) {
        Guest guest = getGuest(id);
        guest.setFullName(updated.getFullName());
        guest.setPhone(updated.getPhone());
        guest.setEmail(updated.getEmail());
        guest.setDietaryRestrictions(updated.getDietaryRestrictions());
        guest.setGroupName(updated.getGroupName());
        guest.setTableNumber(updated.getTableNumber());
        guest.setPlusOneAllowed(updated.getPlusOneAllowed());
        guest.setNotes(updated.getNotes());
        return guestRepository.save(guest);
    }

    public void deleteGuest(Long id) {
        guestRepository.deleteById(id);
    }

    // ==================== Event CRUD ====================

    public Event createEvent(Event event) {
        return eventRepository.save(event);
    }

    public List<Event> getEventsByWedding(Long weddingId) {
        return eventRepository.findByWeddingIdOrderByEventOrderAsc(weddingId);
    }

    public Event updateEvent(Long id, Event updated) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        event.setName(updated.getName());
        event.setDescription(updated.getDescription());
        event.setLocation(updated.getLocation());
        event.setAddress(updated.getAddress());
        event.setStartTime(updated.getStartTime());
        event.setEndTime(updated.getEndTime());
        event.setEventOrder(updated.getEventOrder());
        event.setLatitude(updated.getLatitude());
        event.setLongitude(updated.getLongitude());
        event.setIcon(updated.getIcon());
        event.setColor(updated.getColor());
        return eventRepository.save(event);
    }

    public void deleteEvent(Long id) {
        eventRepository.deleteById(id);
    }

    // ==================== Guest-Event Assignment (Grandma Filter) ====================

    @Transactional
    public void assignGuestToEvents(Long guestId, List<Long> eventIds) {
        guestEventRepository.deleteByGuestId(guestId);
        for (Long eventId : eventIds) {
            guestEventRepository.save(new GuestEvent(guestId, eventId));
        }
    }

    public List<Event> getEventsForGuest(Long guestId) {
        List<GuestEvent> guestEvents = guestEventRepository.findByGuestId(guestId);
        if (guestEvents.isEmpty()) {
            // If no specific assignments, show all events for the wedding
            Guest guest = getGuest(guestId);
            return getEventsByWedding(guest.getWeddingId());
        }
        List<Long> eventIds = guestEvents.stream().map(GuestEvent::getEventId).collect(Collectors.toList());
        return eventRepository.findAllById(eventIds);
    }

    // ==================== RSVP (Public, Token-Based) ====================

    public GuestPortalData getGuestPortalData(String accessToken) {
        Guest guest = guestRepository.findByAccessToken(accessToken)
                .orElseThrow(() -> new RuntimeException("Invalid access token"));

        Wedding wedding = getWedding(guest.getWeddingId());
        List<Event> events = getEventsForGuest(guest.getId());
        List<Rsvp> rsvps = rsvpRepository.findByGuestId(guest.getId());
        List<PaymentQrCode> qrCodes = paymentQrCodeRepository.findByWeddingId(wedding.getId());
        List<Announcement> announcements = announcementRepository.findByWeddingIdOrderByCreatedAtDesc(wedding.getId());
        List<SeatingTable> seatingTables = seatingTableRepository.findByWeddingId(wedding.getId());

        GuestPortalData data = new GuestPortalData();
        data.setWedding(wedding);
        data.setGuest(guest);
        data.setEvents(events);
        data.setRsvps(rsvps);
        data.setPaymentQrCodes(qrCodes);
        data.setAnnouncements(announcements);
        data.setSeatingTables(seatingTables);
        return data;
    }

    @Transactional
    public List<Rsvp> submitRsvp(String accessToken, RsvpRequest request) {
        Guest guest = guestRepository.findByAccessToken(accessToken)
                .orElseThrow(() -> new RuntimeException("Invalid access token"));

        // Update guest info if provided
        if (request.getDietaryRestrictions() != null) {
            guest.setDietaryRestrictions(request.getDietaryRestrictions());
            guestRepository.save(guest);
        }

        List<Rsvp> savedRsvps = new ArrayList<>();
        for (RsvpRequest.EventRsvp eventRsvp : request.getEventRsvps()) {
            Rsvp rsvp = rsvpRepository.findByGuestIdAndEventId(guest.getId(), eventRsvp.getEventId())
                    .orElse(new Rsvp());
            rsvp.setGuestId(guest.getId());
            rsvp.setEventId(eventRsvp.getEventId());
            rsvp.setStatus(eventRsvp.getStatus());
            rsvp.setPlusOneCount(eventRsvp.getPlusOneCount() != null ? eventRsvp.getPlusOneCount() : 0);
            rsvp.setNotes(request.getNotes());
            rsvp.setRespondedAt(LocalDateTime.now());
            savedRsvps.add(rsvpRepository.save(rsvp));
        }
        return savedRsvps;
    }

    // ==================== Budget ====================

    public BudgetItem createBudgetItem(BudgetItem item) {
        return budgetItemRepository.save(item);
    }

    public List<BudgetItem> getBudgetItems(Long weddingId) {
        return budgetItemRepository.findByWeddingId(weddingId);
    }

    public BudgetItem updateBudgetItem(Long id, BudgetItem updated) {
        BudgetItem item = budgetItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget item not found"));
        item.setCategory(updated.getCategory());
        item.setDescription(updated.getDescription());
        item.setVendorName(updated.getVendorName());
        item.setEstimatedCost(updated.getEstimatedCost());
        item.setActualCost(updated.getActualCost());
        item.setPaidStatus(updated.getPaidStatus());
        item.setDueDate(updated.getDueDate());
        item.setContributor(updated.getContributor());
        item.setNotes(updated.getNotes());
        return budgetItemRepository.save(item);
    }

    public void deleteBudgetItem(Long id) {
        budgetItemRepository.deleteById(id);
    }

    // ==================== Seating ====================

    public SeatingTable createSeatingTable(SeatingTable table) {
        return seatingTableRepository.save(table);
    }

    public List<SeatingTable> getSeatingTables(Long weddingId) {
        return seatingTableRepository.findByWeddingId(weddingId);
    }

    public SeatingTable updateSeatingTable(Long id, SeatingTable updated) {
        SeatingTable table = seatingTableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Seating table not found"));
        table.setTableName(updated.getTableName());
        table.setCapacity(updated.getCapacity());
        table.setPositionX(updated.getPositionX());
        table.setPositionY(updated.getPositionY());
        table.setShape(updated.getShape());
        return seatingTableRepository.save(table);
    }

    public void deleteSeatingTable(Long id) {
        seatingTableRepository.deleteById(id);
    }

    // ==================== Announcements ====================

    public Announcement createAnnouncement(Announcement announcement) {
        announcement.setSentAt(LocalDateTime.now());
        return announcementRepository.save(announcement);
    }

    public List<Announcement> getAnnouncements(Long weddingId) {
        return announcementRepository.findByWeddingIdOrderByCreatedAtDesc(weddingId);
    }

    public void deleteAnnouncement(Long id) {
        announcementRepository.deleteById(id);
    }

    // ==================== Payment QR Codes ====================

    public PaymentQrCode createPaymentQrCode(PaymentQrCode qrCode) {
        return paymentQrCodeRepository.save(qrCode);
    }

    public List<PaymentQrCode> getPaymentQrCodes(Long weddingId) {
        return paymentQrCodeRepository.findByWeddingId(weddingId);
    }

    public PaymentQrCode updatePaymentQrCode(Long id, PaymentQrCode updated) {
        PaymentQrCode qrCode = paymentQrCodeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment QR code not found"));
        qrCode.setBankName(updated.getBankName());
        qrCode.setAccountName(updated.getAccountName());
        qrCode.setAccountNumber(updated.getAccountNumber());
        qrCode.setQrImageUrl(updated.getQrImageUrl());
        qrCode.setDescription(updated.getDescription());
        qrCode.setIsPrimary(updated.getIsPrimary());
        return paymentQrCodeRepository.save(qrCode);
    }

    public void deletePaymentQrCode(Long id) {
        paymentQrCodeRepository.deleteById(id);
    }

    // ==================== Media ====================

    public AudioGuestbook saveAudioGuestbook(AudioGuestbook audio) {
        return audioGuestbookRepository.save(audio);
    }

    public List<AudioGuestbook> getAudioGuestbook(Long weddingId) {
        return audioGuestbookRepository.findByWeddingIdOrderByCreatedAtDesc(weddingId);
    }

    public MediaUpload saveMediaUpload(MediaUpload media) {
        return mediaUploadRepository.save(media);
    }

    public List<MediaUpload> getMediaUploads(Long weddingId) {
        return mediaUploadRepository.findByWeddingIdOrderByCreatedAtDesc(weddingId);
    }

    // ==================== Dashboard Stats ====================

    public DashboardStats getDashboardStats(Long weddingId) {
        Wedding wedding = getWedding(weddingId);
        List<Guest> guests = guestRepository.findByWeddingId(weddingId);
        List<Event> events = eventRepository.findByWeddingIdOrderByEventOrderAsc(weddingId);
        List<BudgetItem> budgetItems = budgetItemRepository.findByWeddingId(weddingId);

        DashboardStats stats = new DashboardStats();
        stats.setTotalGuests(guests.size());
        stats.setBudgetCap(wedding.getBudgetCap());

        // RSVP aggregation
        long attending = 0, declined = 0, pending = 0, plusOnes = 0;
        List<DashboardStats.EventRsvpStats> eventStatsList = new ArrayList<>();

        for (Event event : events) {
            long eventAttending = rsvpRepository.countByEventIdAndStatus(event.getId(), "ATTENDING");
            long eventDeclined = rsvpRepository.countByEventIdAndStatus(event.getId(), "DECLINED");
            long eventPending = rsvpRepository.countByEventIdAndStatus(event.getId(), "PENDING");

            attending += eventAttending;
            declined += eventDeclined;
            pending += eventPending;

            DashboardStats.EventRsvpStats eventStats = new DashboardStats.EventRsvpStats();
            eventStats.setEventId(event.getId());
            eventStats.setEventName(event.getName());
            eventStats.setAttending(eventAttending);
            eventStats.setDeclined(eventDeclined);
            eventStats.setPending(eventPending);
            eventStatsList.add(eventStats);
        }

        // Count plus-ones from all RSVPs
        List<Rsvp> allRsvps = new ArrayList<>();
        for (Guest guest : guests) {
            allRsvps.addAll(rsvpRepository.findByGuestId(guest.getId()));
        }
        plusOnes = allRsvps.stream()
                .filter(r -> "ATTENDING".equals(r.getStatus()))
                .mapToLong(r -> r.getPlusOneCount() != null ? r.getPlusOneCount() : 0)
                .sum();

        stats.setTotalAttending(attending);
        stats.setTotalDeclined(declined);
        stats.setTotalPending(pending);
        stats.setTotalPlusOnes(plusOnes);
        stats.setEventStats(eventStatsList);

        // Budget aggregation
        BigDecimal totalEstimated = budgetItems.stream()
                .map(BudgetItem::getEstimatedCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalActual = budgetItems.stream()
                .map(BudgetItem::getActualCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.setTotalEstimatedBudget(totalEstimated);
        stats.setTotalActualSpent(totalActual);

        // Per-head cost calculation (RSVP-linked budget)
        long totalHeads = attending + plusOnes;
        if (totalHeads > 0 && totalEstimated.compareTo(BigDecimal.ZERO) > 0) {
            stats.setPerHeadCost(totalEstimated.divide(BigDecimal.valueOf(totalHeads), 2, RoundingMode.HALF_UP));
        } else {
            stats.setPerHeadCost(BigDecimal.ZERO);
        }

        // Contributor totals (Who-Paid-What)
        Map<String, BigDecimal> contributorTotals = budgetItems.stream()
                .filter(item -> item.getContributor() != null && !item.getContributor().isEmpty())
                .collect(Collectors.groupingBy(
                        BudgetItem::getContributor,
                        Collectors.reducing(BigDecimal.ZERO, BudgetItem::getActualCost, BigDecimal::add)
                ));
        stats.setContributorTotals(contributorTotals);

        // Media counts
        stats.setMediaCount(mediaUploadRepository.countByWeddingId(weddingId));
        stats.setAudioCount(audioGuestbookRepository.findByWeddingIdOrderByCreatedAtDesc(weddingId).size());

        return stats;
    }
}
