package com.reliefmesh.dto;

import com.reliefmesh.entity.DonationStatus;
import com.reliefmesh.entity.ResourceCategory;
import java.time.LocalDateTime;

public class DonationResponseDTO {
    public Long id;
    public Long campId;
    public String campName;
    public Long requestId;
    public String resourceName;
    public ResourceCategory category;
    public Double quantity;
    public String unit;
    public String donorName;
    public DonationStatus status;
    public LocalDateTime donatedAt;

    public DonationResponseDTO() {}
}
