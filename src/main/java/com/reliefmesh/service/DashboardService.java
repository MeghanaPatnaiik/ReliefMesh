package com.reliefmesh.service;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.*;
import com.reliefmesh.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final ReliefCampRepository campRepository;
    private final ResourceRequestRepository requestRepository;
    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final CampService campService;
    private final ResourceRequestService requestService;

    public DashboardService(ReliefCampRepository campRepository,
                            ResourceRequestRepository requestRepository,
                            DonationRepository donationRepository,
                            UserRepository userRepository,
                            CampService campService,
                            ResourceRequestService requestService) {
        this.campRepository = campRepository;
        this.requestRepository = requestRepository;
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.campService = campService;
        this.requestService = requestService;
    }

    public DashboardStatsDTO getStats() {
        long activeCamps = campRepository.countByStatus(CampStatus.ACTIVE);
        Long totalOccupancy = campRepository.sumCurrentOccupancy();
        long pendingRequests = requestRepository.countByStatus(RequestStatus.PENDING);
        long criticalRequests = requestRepository.findByUrgencyLevel(UrgencyLevel.CRITICAL).size();
        long totalDonations = donationRepository.count();
        long totalUsers = userRepository.count();

        List<CampResponseDTO> recentCamps = campRepository.findAllActiveCamps().stream()
                .limit(5).map(campService::toDTO).collect(Collectors.toList());

        List<ResourceRequestResponseDTO> urgentRequests = requestRepository.findAllActiveRequests().stream()
                .filter(r -> r.getUrgencyLevel() == UrgencyLevel.CRITICAL || r.getUrgencyLevel() == UrgencyLevel.HIGH)
                .limit(10).map(requestService::toDTO).collect(Collectors.toList());

        long totalCapacity = campRepository.findAllActiveCamps().stream()
                .mapToLong(c -> c.getCapacity() != null ? c.getCapacity() : 0).sum();

        DashboardStatsDTO dto = new DashboardStatsDTO();
        dto.totalActiveCamps = activeCamps;
        dto.totalCapacity = totalCapacity;
        dto.totalOccupancy = totalOccupancy != null ? totalOccupancy : 0;
        dto.pendingRequests = pendingRequests;
        dto.criticalRequests = criticalRequests;
        dto.totalDonations = totalDonations;
        dto.totalUsers = totalUsers;
        dto.recentCamps = recentCamps;
        dto.urgentRequests = urgentRequests;
        return dto;
    }
}
