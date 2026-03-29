package com.reliefmesh.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "relief_camps")
public class ReliefCamp {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Column(nullable = false)
    private String name;

    @NotBlank private String address;
    private String district;
    private String state;

    @Column(nullable = false) private Double latitude;
    @Column(nullable = false) private Double longitude;

    private Integer capacity;
    private Integer currentOccupancy;

    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private CampStatus status;

    private String disasterType;
    private String contactPerson;
    private String contactPhone;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coordinator_id")
    private User coordinator;

    @OneToMany(mappedBy = "camp", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<InventoryItem> inventory = new ArrayList<>();

    @OneToMany(mappedBy = "camp", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ResourceRequest> requests = new ArrayList<>();

    @Column(updatable = false) private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ReliefCamp() {}

    @PrePersist protected void onCreate() {
        createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now();
        if (status == null) status = CampStatus.ACTIVE;
    }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }

    public static ReliefCampBuilder builder() { return new ReliefCampBuilder(); }

    public static class ReliefCampBuilder {
        private Long id; private String name; private String address;
        private String district; private String state;
        private Double latitude; private Double longitude;
        private Integer capacity; private Integer currentOccupancy;
        private CampStatus status; private String disasterType;
        private String contactPerson; private String contactPhone;
        private User coordinator;

        public ReliefCampBuilder id(Long v)               { this.id = v; return this; }
        public ReliefCampBuilder name(String v)            { this.name = v; return this; }
        public ReliefCampBuilder address(String v)         { this.address = v; return this; }
        public ReliefCampBuilder district(String v)        { this.district = v; return this; }
        public ReliefCampBuilder state(String v)           { this.state = v; return this; }
        public ReliefCampBuilder latitude(Double v)        { this.latitude = v; return this; }
        public ReliefCampBuilder longitude(Double v)       { this.longitude = v; return this; }
        public ReliefCampBuilder capacity(Integer v)       { this.capacity = v; return this; }
        public ReliefCampBuilder currentOccupancy(Integer v){ this.currentOccupancy = v; return this; }
        public ReliefCampBuilder status(CampStatus v)      { this.status = v; return this; }
        public ReliefCampBuilder disasterType(String v)    { this.disasterType = v; return this; }
        public ReliefCampBuilder contactPerson(String v)   { this.contactPerson = v; return this; }
        public ReliefCampBuilder contactPhone(String v)    { this.contactPhone = v; return this; }
        public ReliefCampBuilder coordinator(User v)       { this.coordinator = v; return this; }
        public ReliefCamp build() {
            ReliefCamp c = new ReliefCamp();
            c.id = id; c.name = name; c.address = address; c.district = district;
            c.state = state; c.latitude = latitude; c.longitude = longitude;
            c.capacity = capacity; c.currentOccupancy = currentOccupancy;
            c.status = status; c.disasterType = disasterType;
            c.contactPerson = contactPerson; c.contactPhone = contactPhone;
            c.coordinator = coordinator;
            return c;
        }
    }

    public Long getId()                    { return id; }
    public String getName()                { return name; }
    public String getAddress()             { return address; }
    public String getDistrict()            { return district; }
    public String getState()               { return state; }
    public Double getLatitude()            { return latitude; }
    public Double getLongitude()           { return longitude; }
    public Integer getCapacity()           { return capacity; }
    public Integer getCurrentOccupancy()   { return currentOccupancy; }
    public CampStatus getStatus()          { return status; }
    public String getDisasterType()        { return disasterType; }
    public String getContactPerson()       { return contactPerson; }
    public String getContactPhone()        { return contactPhone; }
    public User getCoordinator()           { return coordinator; }
    public List<InventoryItem> getInventory() { return inventory; }
    public List<ResourceRequest> getRequests() { return requests; }
    public LocalDateTime getCreatedAt()    { return createdAt; }
    public LocalDateTime getUpdatedAt()    { return updatedAt; }

    public void setName(String v)               { this.name = v; }
    public void setAddress(String v)            { this.address = v; }
    public void setDistrict(String v)           { this.district = v; }
    public void setState(String v)              { this.state = v; }
    public void setLatitude(Double v)           { this.latitude = v; }
    public void setLongitude(Double v)          { this.longitude = v; }
    public void setCapacity(Integer v)          { this.capacity = v; }
    public void setCurrentOccupancy(Integer v)  { this.currentOccupancy = v; }
    public void setStatus(CampStatus v)         { this.status = v; }
    public void setDisasterType(String v)       { this.disasterType = v; }
    public void setContactPerson(String v)      { this.contactPerson = v; }
    public void setContactPhone(String v)       { this.contactPhone = v; }
    public void setCoordinator(User v)          { this.coordinator = v; }
}
