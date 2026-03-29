package com.reliefmesh.dto;

import com.reliefmesh.entity.RequestStatus;
import com.reliefmesh.entity.ResourceCategory;
import com.reliefmesh.entity.UrgencyLevel;
import java.time.LocalDateTime;

public class ResourceRequestResponseDTO {
    public Long id;
    public Long campId;
    public String campName;
    public String resourceName;
    public ResourceCategory category;
    public Double quantityRequested;
    public Double quantityFulfilled;
    public String unit;
    public String description;
    public RequestStatus status;
    public UrgencyLevel urgencyLevel;
    public UserResponseDTO requestedBy;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    public ResourceRequestResponseDTO() {}
}
