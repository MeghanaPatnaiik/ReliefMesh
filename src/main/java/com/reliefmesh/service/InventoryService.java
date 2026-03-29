package com.reliefmesh.service;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.*;
import com.reliefmesh.exception.ResourceNotFoundException;
import com.reliefmesh.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class InventoryService {

    private final InventoryItemRepository inventoryRepository;
    private final ReliefCampRepository campRepository;

    public InventoryService(InventoryItemRepository inventoryRepository, ReliefCampRepository campRepository) {
        this.inventoryRepository = inventoryRepository;
        this.campRepository = campRepository;
    }

    @Transactional
    public InventoryResponseDTO addOrUpdateItem(Long campId, InventoryCreateDTO dto) {
        ReliefCamp camp = campRepository.findById(campId)
                .orElseThrow(() -> new ResourceNotFoundException("ReliefCamp", campId));
        Optional<InventoryItem> existing = inventoryRepository.findByCampIdAndResourceName(campId, dto.resourceName);
        InventoryItem item;
        if (existing.isPresent()) {
            item = existing.get();
            item.setQuantity(item.getQuantity() + dto.quantity);
            if (dto.minimumThreshold != null) item.setMinimumThreshold(dto.minimumThreshold);
            if (dto.unit != null) item.setUnit(dto.unit);
            if (dto.category != null) item.setCategory(dto.category);
        } else {
            item = InventoryItem.builder().camp(camp).resourceName(dto.resourceName)
                    .category(dto.category).quantity(dto.quantity).unit(dto.unit)
                    .minimumThreshold(dto.minimumThreshold).build();
        }
        return toDTO(inventoryRepository.save(item));
    }

    @Transactional
    public InventoryResponseDTO setQuantity(Long campId, Long itemId, Double quantity) {
        InventoryItem item = inventoryRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("InventoryItem", itemId));
        if (!item.getCamp().getId().equals(campId))
            throw new ResourceNotFoundException("InventoryItem not in camp " + campId);
        item.setQuantity(quantity);
        return toDTO(inventoryRepository.save(item));
    }

    @Transactional
    public void removeItem(Long campId, Long itemId) {
        InventoryItem item = inventoryRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("InventoryItem", itemId));
        if (!item.getCamp().getId().equals(campId))
            throw new ResourceNotFoundException("InventoryItem not in camp " + campId);
        inventoryRepository.delete(item);
    }

    public List<InventoryResponseDTO> getCampInventory(Long campId) {
        return inventoryRepository.findByCampId(campId).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<InventoryResponseDTO> getLowStockItems(Long campId) {
        return inventoryRepository.findLowStockByCampId(campId).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<InventoryResponseDTO> getAllLowStock() {
        return inventoryRepository.findAllLowStock().stream().map(this::toDTO).collect(Collectors.toList());
    }

    private InventoryResponseDTO toDTO(InventoryItem item) {
        InventoryResponseDTO dto = new InventoryResponseDTO();
        dto.id = item.getId(); dto.campId = item.getCamp().getId();
        dto.campName = item.getCamp().getName(); dto.resourceName = item.getResourceName();
        dto.category = item.getCategory(); dto.quantity = item.getQuantity();
        dto.unit = item.getUnit(); dto.minimumThreshold = item.getMinimumThreshold();
        dto.belowThreshold = item.isBelowThreshold(); dto.lastUpdated = item.getLastUpdated();
        return dto;
    }
}
