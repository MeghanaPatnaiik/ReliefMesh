package com.reliefmesh.dto;

import java.util.List;

public class DashboardStatsDTO {
    public long totalActiveCamps;
    public long totalCapacity;
    public long totalOccupancy;
    public long pendingRequests;
    public long criticalRequests;
    public long totalDonations;
    public long totalUsers;
    public List<CampResponseDTO> recentCamps;
    public List<ResourceRequestResponseDTO> urgentRequests;

    public DashboardStatsDTO() {}
}
