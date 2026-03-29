package com.reliefmesh.dto;

import com.reliefmesh.entity.ResourceCategory;
import java.time.LocalDateTime;

public class InventoryResponseDTO {
    public Long id;
    public Long campId;
    public String campName;
    public String resourceName;
    public ResourceCategory category;
    public Double quantity;
    public String unit;
    public Double minimumThreshold;
    public boolean belowThreshold;
    public LocalDateTime lastUpdated;

    public InventoryResponseDTO() {}
}
