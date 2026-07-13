package com.wedding.platform.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class DashboardStats {

    private long totalGuests;
    private long totalAttending;
    private long totalDeclined;
    private long totalPending;
    private long totalPlusOnes;
    private BigDecimal totalEstimatedBudget;
    private BigDecimal totalActualSpent;
    private BigDecimal budgetCap;
    private BigDecimal perHeadCost;
    private long mediaCount;
    private long audioCount;
    private List<EventRsvpStats> eventStats;
    private Map<String, BigDecimal> contributorTotals;

    public static class EventRsvpStats {
        private Long eventId;
        private String eventName;
        private long attending;
        private long declined;
        private long pending;

        public Long getEventId() { return eventId; }
        public void setEventId(Long eventId) { this.eventId = eventId; }

        public String getEventName() { return eventName; }
        public void setEventName(String eventName) { this.eventName = eventName; }

        public long getAttending() { return attending; }
        public void setAttending(long attending) { this.attending = attending; }

        public long getDeclined() { return declined; }
        public void setDeclined(long declined) { this.declined = declined; }

        public long getPending() { return pending; }
        public void setPending(long pending) { this.pending = pending; }
    }

    // Getters and Setters
    public long getTotalGuests() { return totalGuests; }
    public void setTotalGuests(long totalGuests) { this.totalGuests = totalGuests; }

    public long getTotalAttending() { return totalAttending; }
    public void setTotalAttending(long totalAttending) { this.totalAttending = totalAttending; }

    public long getTotalDeclined() { return totalDeclined; }
    public void setTotalDeclined(long totalDeclined) { this.totalDeclined = totalDeclined; }

    public long getTotalPending() { return totalPending; }
    public void setTotalPending(long totalPending) { this.totalPending = totalPending; }

    public long getTotalPlusOnes() { return totalPlusOnes; }
    public void setTotalPlusOnes(long totalPlusOnes) { this.totalPlusOnes = totalPlusOnes; }

    public BigDecimal getTotalEstimatedBudget() { return totalEstimatedBudget; }
    public void setTotalEstimatedBudget(BigDecimal totalEstimatedBudget) { this.totalEstimatedBudget = totalEstimatedBudget; }

    public BigDecimal getTotalActualSpent() { return totalActualSpent; }
    public void setTotalActualSpent(BigDecimal totalActualSpent) { this.totalActualSpent = totalActualSpent; }

    public BigDecimal getBudgetCap() { return budgetCap; }
    public void setBudgetCap(BigDecimal budgetCap) { this.budgetCap = budgetCap; }

    public BigDecimal getPerHeadCost() { return perHeadCost; }
    public void setPerHeadCost(BigDecimal perHeadCost) { this.perHeadCost = perHeadCost; }

    public long getMediaCount() { return mediaCount; }
    public void setMediaCount(long mediaCount) { this.mediaCount = mediaCount; }

    public long getAudioCount() { return audioCount; }
    public void setAudioCount(long audioCount) { this.audioCount = audioCount; }

    public List<EventRsvpStats> getEventStats() { return eventStats; }
    public void setEventStats(List<EventRsvpStats> eventStats) { this.eventStats = eventStats; }

    public Map<String, BigDecimal> getContributorTotals() { return contributorTotals; }
    public void setContributorTotals(Map<String, BigDecimal> contributorTotals) { this.contributorTotals = contributorTotals; }
}
