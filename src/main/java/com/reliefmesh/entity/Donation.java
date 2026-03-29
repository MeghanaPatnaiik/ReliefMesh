package com.reliefmesh.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "donations")
public class Donation {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "donor_id")
    private User donor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camp_id", nullable = false)
    private ReliefCamp camp;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id")
    private ResourceRequest request;

    private String resourceName;

    @Enumerated(EnumType.STRING)
    private ResourceCategory category;

    private Double quantity;
    private String unit;
    private String donorName;
    private String donorContact;
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DonationStatus status;

    @Column(updatable = false)
    private LocalDateTime donatedAt;

    public Donation() {}

    @PrePersist protected void onCreate() {
        donatedAt = LocalDateTime.now();
        if (status == null) status = DonationStatus.PLEDGED;
    }

    public static DonationBuilder builder() { return new DonationBuilder(); }

    public static class DonationBuilder {
        private User donor; private ReliefCamp camp; private ResourceRequest request;
        private String resourceName; private ResourceCategory category;
        private Double quantity; private String unit;
        private String donorName; private String donorContact; private String notes;
        private DonationStatus status;

        public DonationBuilder donor(User v)                   { this.donor = v; return this; }
        public DonationBuilder camp(ReliefCamp v)              { this.camp = v; return this; }
        public DonationBuilder request(ResourceRequest v)      { this.request = v; return this; }
        public DonationBuilder resourceName(String v)          { this.resourceName = v; return this; }
        public DonationBuilder category(ResourceCategory v)    { this.category = v; return this; }
        public DonationBuilder quantity(Double v)              { this.quantity = v; return this; }
        public DonationBuilder unit(String v)                  { this.unit = v; return this; }
        public DonationBuilder donorName(String v)             { this.donorName = v; return this; }
        public DonationBuilder donorContact(String v)          { this.donorContact = v; return this; }
        public DonationBuilder notes(String v)                 { this.notes = v; return this; }
        public DonationBuilder status(DonationStatus v)        { this.status = v; return this; }
        public Donation build() {
            Donation d = new Donation();
            d.donor = donor; d.camp = camp; d.request = request;
            d.resourceName = resourceName; d.category = category;
            d.quantity = quantity; d.unit = unit; d.donorName = donorName;
            d.donorContact = donorContact; d.notes = notes; d.status = status;
            return d;
        }
    }

    public Long getId()                    { return id; }
    public User getDonor()                 { return donor; }
    public ReliefCamp getCamp()            { return camp; }
    public ResourceRequest getRequest()    { return request; }
    public String getResourceName()        { return resourceName; }
    public ResourceCategory getCategory()  { return category; }
    public Double getQuantity()            { return quantity; }
    public String getUnit()                { return unit; }
    public String getDonorName()           { return donorName; }
    public String getDonorContact()        { return donorContact; }
    public String getNotes()               { return notes; }
    public DonationStatus getStatus()      { return status; }
    public LocalDateTime getDonatedAt()    { return donatedAt; }

    public void setStatus(DonationStatus v) { this.status = v; }
    public void setDonor(User v)            { this.donor = v; }
}
