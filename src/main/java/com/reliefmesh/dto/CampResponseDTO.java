package com.reliefmesh.dto;

import com.reliefmesh.entity.CampStatus;
import java.time.LocalDateTime;

public class CampResponseDTO {
    public Long id;
    public String name;
    public String address;
    public String district;
    public String state;
    public Double latitude;
    public Double longitude;
    public Integer capacity;
    public Integer currentOccupancy;
    public CampStatus status;
    public String disasterType;
    public String contactPerson;
    public String contactPhone;
    public UserResponseDTO coordinator;
    public int totalInventoryItems;
    public long pendingRequests;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    public CampResponseDTO() {}
}
