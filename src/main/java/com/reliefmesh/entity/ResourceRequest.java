package com.reliefmesh.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resource_requests")
public class ResourceRequest {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camp_id", nullable = false)
    private ReliefCamp camp;

    @Column(nullable = false) private String resourceName;

    @Enumerated(EnumType.STRING) private ResourceCategory category;

    @Column(nullable = false) private Double quantityRequested;
    private Double quantityFulfilled;
    private String unit;
    private String description;

    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private RequestStatus status;

    @Enumerated(EnumType.STRING)
    private UrgencyLevel urgencyLevel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by_id")
    private User requestedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fulfilled_by_id")
    private User fulfilledBy;

    @Column(updatable = false) private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime fulfilledAt;

    public ResourceRequest() {}

    @PrePersist protected void onCreate() {
        createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now();
        if (status == null) status = RequestStatus.PENDING;
        if (quantityFulfilled == null) quantityFulfilled = 0.0;
    }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }

    public static ResourceRequestBuilder builder() { return new ResourceRequestBuilder(); }

    public static class ResourceRequestBuilder {
        private ReliefCamp camp; private String resourceName;
        private ResourceCategory category; private Double quantityRequested;
        private Double quantityFulfilled = 0.0; private String unit;
        private String description; private RequestStatus status;
        private UrgencyLevel urgencyLevel; private User requestedBy; private User fulfilledBy;

        public ResourceRequestBuilder camp(ReliefCamp v)               { this.camp = v; return this; }
        public ResourceRequestBuilder resourceName(String v)            { this.resourceName = v; return this; }
        public ResourceRequestBuilder category(ResourceCategory v)      { this.category = v; return this; }
        public ResourceRequestBuilder quantityRequested(Double v)       { this.quantityRequested = v; return this; }
        public ResourceRequestBuilder quantityFulfilled(Double v)       { this.quantityFulfilled = v; return this; }
        public ResourceRequestBuilder unit(String v)                    { this.unit = v; return this; }
        public ResourceRequestBuilder description(String v)             { this.description = v; return this; }
        public ResourceRequestBuilder status(RequestStatus v)           { this.status = v; return this; }
        public ResourceRequestBuilder urgencyLevel(UrgencyLevel v)      { this.urgencyLevel = v; return this; }
        public ResourceRequestBuilder requestedBy(User v)               { this.requestedBy = v; return this; }
        public ResourceRequestBuilder fulfilledBy(User v)               { this.fulfilledBy = v; return this; }
        public ResourceRequest build() {
            ResourceRequest r = new ResourceRequest();
            r.camp = camp; r.resourceName = resourceName; r.category = category;
            r.quantityRequested = quantityRequested; r.quantityFulfilled = quantityFulfilled;
            r.unit = unit; r.description = description; r.status = status;
            r.urgencyLevel = urgencyLevel; r.requestedBy = requestedBy; r.fulfilledBy = fulfilledBy;
            return r;
        }
    }

    public Long getId()                      { return id; }
    public ReliefCamp getCamp()              { return camp; }
    public String getResourceName()          { return resourceName; }
    public ResourceCategory getCategory()    { return category; }
    public Double getQuantityRequested()     { return quantityRequested; }
    public Double getQuantityFulfilled()     { return quantityFulfilled; }
    public String getUnit()                  { return unit; }
    public String getDescription()           { return description; }
    public RequestStatus getStatus()         { return status; }
    public UrgencyLevel getUrgencyLevel()    { return urgencyLevel; }
    public User getRequestedBy()             { return requestedBy; }
    public User getFulfilledBy()             { return fulfilledBy; }
    public LocalDateTime getCreatedAt()      { return createdAt; }
    public LocalDateTime getUpdatedAt()      { return updatedAt; }
    public LocalDateTime getFulfilledAt()    { return fulfilledAt; }

    public void setQuantityFulfilled(Double v)   { this.quantityFulfilled = v; }
    public void setStatus(RequestStatus v)        { this.status = v; }
    public void setFulfilledBy(User v)            { this.fulfilledBy = v; }
    public void setFulfilledAt(LocalDateTime v)   { this.fulfilledAt = v; }
    public void setResourceName(String v)         { this.resourceName = v; }
    public void setCategory(ResourceCategory v)   { this.category = v; }
    public void setUnit(String v)                 { this.unit = v; }
    public void setDescription(String v)          { this.description = v; }
    public void setUrgencyLevel(UrgencyLevel v)   { this.urgencyLevel = v; }
}
