package com.reliefmesh.service;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.*;
import com.reliefmesh.exception.ResourceNotFoundException;
import com.reliefmesh.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final ReliefCampRepository campRepository;
    private final ResourceRequestRepository requestRepository;
    private final UserRepository userRepository;

    public DonationService(DonationRepository donationRepository, ReliefCampRepository campRepository,
                           ResourceRequestRepository requestRepository, UserRepository userRepository) {
        this.donationRepository = donationRepository;
        this.campRepository = campRepository;
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public DonationResponseDTO createDonation(DonationCreateDTO dto, String donorEmail) {
        ReliefCamp camp = campRepository.findById(dto.campId)
                .orElseThrow(() -> new ResourceNotFoundException("ReliefCamp", dto.campId));
        User donor = userRepository.findByEmail(donorEmail).orElse(null);
        Donation.DonationBuilder builder = Donation.builder()
                .camp(camp).resourceName(dto.resourceName).category(dto.category)
                .quantity(dto.quantity).unit(dto.unit).donorName(dto.donorName)
                .donorContact(dto.donorContact).notes(dto.notes)
                .status(DonationStatus.PLEDGED).donor(donor);
        if (dto.requestId != null) {
            ResourceRequest req = requestRepository.findById(dto.requestId)
                    .orElseThrow(() -> new ResourceNotFoundException("ResourceRequest", dto.requestId));
            builder.request(req);
        }
        return toDTO(donationRepository.save(builder.build()));
    }

    @Transactional
    public DonationResponseDTO updateStatus(Long id, DonationStatus status) {
        Donation donation = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation", id));
        donation.setStatus(status);
        return toDTO(donationRepository.save(donation));
    }

    public List<DonationResponseDTO> getDonationsByCamp(Long campId) {
        return donationRepository.findByCampId(campId).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<DonationResponseDTO> getMyDonations(String email) {
        return userRepository.findByEmail(email)
                .map(u -> donationRepository.findByDonorId(u.getId()).stream()
                        .map(this::toDTO).collect(Collectors.toList()))
                .orElse(List.of());
    }

    public List<DonationResponseDTO> getAllDonations() {
        return donationRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    private DonationResponseDTO toDTO(Donation d) {
        DonationResponseDTO dto = new DonationResponseDTO();
        dto.id = d.getId(); dto.campId = d.getCamp().getId(); dto.campName = d.getCamp().getName();
        dto.requestId = d.getRequest() != null ? d.getRequest().getId() : null;
        dto.resourceName = d.getResourceName(); dto.category = d.getCategory();
        dto.quantity = d.getQuantity(); dto.unit = d.getUnit();
        dto.donorName = d.getDonorName(); dto.status = d.getStatus(); dto.donatedAt = d.getDonatedAt();
        return dto;
    }
}
