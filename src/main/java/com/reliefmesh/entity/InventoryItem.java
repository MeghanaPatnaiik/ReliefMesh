package com.reliefmesh.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventory_items")
public class InventoryItem {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camp_id", nullable = false)
    private ReliefCamp camp;

    @Column(nullable = false)
    private String resourceName;

    @Enumerated(EnumType.STRING)
    private ResourceCategory category;

    private Double quantity;
    private String unit;
    private Double minimumThreshold;

    @Column(updatable = false)
    private LocalDateTime lastUpdated;

    public InventoryItem() {}

    @PrePersist @PreUpdate
    protected void onUpdate() { lastUpdated = LocalDateTime.now(); }

    public static InventoryItemBuilder builder() { return new InventoryItemBuilder(); }

    public static class InventoryItemBuilder {
        private ReliefCamp camp; private String resourceName;
        private ResourceCategory category; private Double quantity;
        private String unit; private Double minimumThreshold;

        public InventoryItemBuilder camp(ReliefCamp v)             { this.camp = v; return this; }
        public InventoryItemBuilder resourceName(String v)          { this.resourceName = v; return this; }
        public InventoryItemBuilder category(ResourceCategory v)    { this.category = v; return this; }
        public InventoryItemBuilder quantity(Double v)              { this.quantity = v; return this; }
        public InventoryItemBuilder unit(String v)                  { this.unit = v; return this; }
        public InventoryItemBuilder minimumThreshold(Double v)      { this.minimumThreshold = v; return this; }
        public InventoryItem build() {
            InventoryItem i = new InventoryItem();
            i.camp = camp; i.resourceName = resourceName; i.category = category;
            i.quantity = quantity; i.unit = unit; i.minimumThreshold = minimumThreshold;
            return i;
        }
    }

    public Long getId()                    { return id; }
    public ReliefCamp getCamp()            { return camp; }
    public String getResourceName()        { return resourceName; }
    public ResourceCategory getCategory()  { return category; }
    public Double getQuantity()            { return quantity; }
    public String getUnit()                { return unit; }
    public Double getMinimumThreshold()    { return minimumThreshold; }
    public LocalDateTime getLastUpdated()  { return lastUpdated; }

    public void setCamp(ReliefCamp v)             { this.camp = v; }
    public void setResourceName(String v)          { this.resourceName = v; }
    public void setCategory(ResourceCategory v)    { this.category = v; }
    public void setQuantity(Double v)              { this.quantity = v; }
    public void setUnit(String v)                  { this.unit = v; }
    public void setMinimumThreshold(Double v)      { this.minimumThreshold = v; }

    public boolean isBelowThreshold() {
        if (minimumThreshold == null) return false;
        return quantity != null && quantity < minimumThreshold;
    }
}
