package com.reliefmesh.service;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.*;
import com.reliefmesh.exception.BadRequestException;
import com.reliefmesh.exception.ResourceNotFoundException;
import com.reliefmesh.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResourceRequestService {

    private final ResourceRequestRepository requestRepository;
    private final ReliefCampRepository campRepository;
    private final UserRepository userRepository;
    private final DonationRepository donationRepository;
    private final InventoryItemRepository inventoryRepository;

    public ResourceRequestService(ResourceRequestRepository requestRepository,
                                   ReliefCampRepository campRepository,
                                   UserRepository userRepository,
                                   DonationRepository donationRepository,
                                   InventoryItemRepository inventoryRepository) {
        this.requestRepository = requestRepository;
        this.campRepository = campRepository;
        this.userRepository = userRepository;
        this.donationRepository = donationRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional
    public ResourceRequestResponseDTO createRequest(Long campId, ResourceRequestCreateDTO dto, String requesterEmail) {
        ReliefCamp camp = campRepository.findById(campId)
                .orElseThrow(() -> new ResourceNotFoundException("ReliefCamp", campId));
        User requester = userRepository.findByEmail(requesterEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + requesterEmail));
        ResourceRequest request = ResourceRequest.builder()
                .camp(camp).resourceName(dto.resourceName).category(dto.category)
                .quantityRequested(dto.quantityRequested).quantityFulfilled(0.0)
                .unit(dto.unit).description(dto.description)
                .urgencyLevel(dto.urgencyLevel != null ? dto.urgencyLevel : UrgencyLevel.MEDIUM)
                .status(RequestStatus.PENDING).requestedBy(requester).build();
        return toDTO(requestRepository.save(request));
    }

    @Transactional
    public ResourceRequestResponseDTO fulfillRequest(Long requestId, FulfillDTO dto, String fulfillerEmail) {
        ResourceRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("ResourceRequest", requestId));
        if (request.getStatus() == RequestStatus.FULFILLED || request.getStatus() == RequestStatus.CANCELLED)
            throw new BadRequestException("Request is already " + request.getStatus());
        double remaining = request.getQuantityRequested() - request.getQuantityFulfilled();
        if (dto.quantityToFulfill > remaining)
            throw new BadRequestException("Cannot fulfill more than remaining: " + remaining);
        User fulfiller = userRepository.findByEmail(fulfillerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + fulfillerEmail));
        request.setQuantityFulfilled(request.getQuantityFulfilled() + dto.quantityToFulfill);
        request.setFulfilledBy(fulfiller);
        if (request.getQuantityFulfilled() >= request.getQuantityRequested()) {
            request.setStatus(RequestStatus.FULFILLED);
            request.setFulfilledAt(LocalDateTime.now());
        } else {
            request.setStatus(RequestStatus.PARTIALLY_FULFILLED);
        }
        Donation donation = Donation.builder()
                .camp(request.getCamp()).request(request)
                .resourceName(request.getResourceName()).category(request.getCategory())
                .quantity(dto.quantityToFulfill).unit(request.getUnit())
                .donorName(dto.donorName != null ? dto.donorName : fulfiller.getFullName())
                .donorContact(dto.donorContact).notes(dto.notes)
                .status(DonationStatus.PLEDGED).donor(fulfiller).build();
        donationRepository.save(donation);
        inventoryRepository.findByCampIdAndResourceName(request.getCamp().getId(), request.getResourceName())
                .ifPresent(item -> {
                    item.setQuantity(item.getQuantity() + dto.quantityToFulfill);
                    inventoryRepository.save(item);
                });
        return toDTO(requestRepository.save(request));
    }

    @Transactional
    public ResourceRequestResponseDTO cancelRequest(Long requestId, String email) {
        ResourceRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("ResourceRequest", requestId));
        request.setStatus(RequestStatus.CANCELLED);
        return toDTO(requestRepository.save(request));
    }

    public ResourceRequestResponseDTO getById(Long id) {
        return toDTO(requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ResourceRequest", id)));
    }

    public List<ResourceRequestResponseDTO> getAllActive() {
        return requestRepository.findAllActiveRequests().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<ResourceRequestResponseDTO> getActiveByCamp(Long campId) {
        return requestRepository.findActiveByCampId(campId).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<ResourceRequestResponseDTO> getAllByCamp(Long campId) {
        return requestRepository.findByCampId(campId).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<ResourceRequestResponseDTO> getByStatus(RequestStatus status) {
        return requestRepository.findByStatus(status).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<ResourceRequestResponseDTO> getByUrgency(UrgencyLevel urgencyLevel) {
        return requestRepository.findByUrgencyLevel(urgencyLevel).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public ResourceRequestResponseDTO toDTO(ResourceRequest r) {
        ResourceRequestResponseDTO dto = new ResourceRequestResponseDTO();
        dto.id = r.getId(); dto.campId = r.getCamp().getId(); dto.campName = r.getCamp().getName();
        dto.resourceName = r.getResourceName(); dto.category = r.getCategory();
        dto.quantityRequested = r.getQuantityRequested(); dto.quantityFulfilled = r.getQuantityFulfilled();
        dto.unit = r.getUnit(); dto.description = r.getDescription();
        dto.status = r.getStatus(); dto.urgencyLevel = r.getUrgencyLevel();
        dto.requestedBy = r.getRequestedBy() != null ? toUserDTO(r.getRequestedBy()) : null;
        dto.createdAt = r.getCreatedAt(); dto.updatedAt = r.getUpdatedAt();
        return dto;
    }

    private UserResponseDTO toUserDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.id = user.getId(); dto.fullName = user.getFullName(); dto.email = user.getEmail();
        dto.role = user.getRole(); dto.phone = user.getPhone(); dto.organization = user.getOrganization();
        return dto;
    }
}
