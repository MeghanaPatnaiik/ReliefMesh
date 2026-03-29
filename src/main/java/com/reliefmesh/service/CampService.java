package com.reliefmesh.service;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.*;
import com.reliefmesh.exception.BadRequestException;
import com.reliefmesh.exception.ResourceNotFoundException;
import com.reliefmesh.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CampService {

    private final ReliefCampRepository campRepository;
    private final UserRepository userRepository;
    private final ResourceRequestRepository requestRepository;

    public CampService(ReliefCampRepository campRepository, UserRepository userRepository,
                       ResourceRequestRepository requestRepository) {
        this.campRepository = campRepository;
        this.userRepository = userRepository;
        this.requestRepository = requestRepository;
    }

    @Transactional
    public CampResponseDTO createCamp(CampCreateDTO dto) {
        ReliefCamp camp = ReliefCamp.builder()
                .name(dto.name).address(dto.address).district(dto.district).state(dto.state)
                .latitude(dto.latitude).longitude(dto.longitude).capacity(dto.capacity)
                .currentOccupancy(dto.currentOccupancy != null ? dto.currentOccupancy : 0)
                .disasterType(dto.disasterType).contactPerson(dto.contactPerson)
                .contactPhone(dto.contactPhone).status(CampStatus.ACTIVE).build();
        if (dto.coordinatorId != null) {
            User coord = userRepository.findById(dto.coordinatorId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", dto.coordinatorId));
            camp.setCoordinator(coord);
        }
        return toDTO(campRepository.save(camp));
    }

    @Transactional
    public CampResponseDTO updateCamp(Long id, CampCreateDTO dto) {
        ReliefCamp camp = findById(id);
        camp.setName(dto.name); camp.setAddress(dto.address); camp.setDistrict(dto.district);
        camp.setState(dto.state); camp.setLatitude(dto.latitude); camp.setLongitude(dto.longitude);
        camp.setCapacity(dto.capacity); camp.setCurrentOccupancy(dto.currentOccupancy);
        camp.setDisasterType(dto.disasterType); camp.setContactPerson(dto.contactPerson);
        camp.setContactPhone(dto.contactPhone);
        if (dto.coordinatorId != null) {
            User coord = userRepository.findById(dto.coordinatorId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", dto.coordinatorId));
            camp.setCoordinator(coord);
        }
        return toDTO(campRepository.save(camp));
    }

    @Transactional
    public CampResponseDTO updateStatus(Long id, CampStatus status) {
        ReliefCamp camp = findById(id);
        camp.setStatus(status);
        return toDTO(campRepository.save(camp));
    }

    @Transactional
    public CampResponseDTO updateOccupancy(Long id, Integer occupancy) {
        ReliefCamp camp = findById(id);
        if (camp.getCapacity() != null && occupancy > camp.getCapacity())
            throw new BadRequestException("Occupancy cannot exceed capacity of " + camp.getCapacity());
        camp.setCurrentOccupancy(occupancy);
        if (camp.getCapacity() != null && occupancy >= camp.getCapacity())
            camp.setStatus(CampStatus.FULL);
        else
            camp.setStatus(CampStatus.ACTIVE);
        return toDTO(campRepository.save(camp));
    }

    @Transactional
    public void deleteCamp(Long id) { campRepository.delete(findById(id)); }

    public CampResponseDTO getCampById(Long id) { return toDTO(findById(id)); }

    public List<CampResponseDTO> getAllCamps() {
        return campRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<CampResponseDTO> getActiveCamps() {
        return campRepository.findAllActiveCamps().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<CampResponseDTO> getCampsByStatus(CampStatus status) {
        return campRepository.findByStatus(status).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<CampResponseDTO> getCampsByCoordinator(Long coordinatorId) {
        return campRepository.findByCoordinatorId(coordinatorId).stream().map(this::toDTO).collect(Collectors.toList());
    }

    private ReliefCamp findById(Long id) {
        return campRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ReliefCamp", id));
    }

    public CampResponseDTO toDTO(ReliefCamp camp) {
        long pending = requestRepository.findActiveByCampId(camp.getId()).size();
        CampResponseDTO dto = new CampResponseDTO();
        dto.id = camp.getId(); dto.name = camp.getName(); dto.address = camp.getAddress();
        dto.district = camp.getDistrict(); dto.state = camp.getState();
        dto.latitude = camp.getLatitude(); dto.longitude = camp.getLongitude();
        dto.capacity = camp.getCapacity(); dto.currentOccupancy = camp.getCurrentOccupancy();
        dto.status = camp.getStatus(); dto.disasterType = camp.getDisasterType();
        dto.contactPerson = camp.getContactPerson(); dto.contactPhone = camp.getContactPhone();
        dto.coordinator = camp.getCoordinator() != null ? toUserDTO(camp.getCoordinator()) : null;
        dto.totalInventoryItems = camp.getInventory().size();
        dto.pendingRequests = pending;
        dto.createdAt = camp.getCreatedAt(); dto.updatedAt = camp.getUpdatedAt();
        return dto;
    }

    private UserResponseDTO toUserDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.id = user.getId(); dto.fullName = user.getFullName(); dto.email = user.getEmail();
        dto.role = user.getRole(); dto.phone = user.getPhone(); dto.organization = user.getOrganization();
        return dto;
    }
}
