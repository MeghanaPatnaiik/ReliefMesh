package com.reliefmesh.controller;

import com.reliefmesh.dto.*;
import com.reliefmesh.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/inventory")
public class InventoryController {
    private final InventoryService inventoryService;
    public InventoryController(InventoryService inventoryService) { this.inventoryService = inventoryService; }

    @GetMapping("/camp/{campId}")
    public ResponseEntity<ApiResponse<List<InventoryResponseDTO>>> getCampInventory(@PathVariable Long campId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getCampInventory(campId)));
    }
    @GetMapping("/camp/{campId}/low-stock")
    public ResponseEntity<ApiResponse<List<InventoryResponseDTO>>> getLowStock(@PathVariable Long campId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getLowStockItems(campId)));
    }
    @GetMapping("/low-stock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<InventoryResponseDTO>>> getAllLowStock() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getAllLowStock()));
    }
    @PostMapping("/camp/{campId}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<InventoryResponseDTO>> addOrUpdateItem(@PathVariable Long campId, @Valid @RequestBody InventoryCreateDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Inventory updated", inventoryService.addOrUpdateItem(campId, dto)));
    }
    @PatchMapping("/camp/{campId}/item/{itemId}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<InventoryResponseDTO>> setQuantity(@PathVariable Long campId, @PathVariable Long itemId, @RequestParam Double quantity) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.setQuantity(campId, itemId, quantity)));
    }
    @DeleteMapping("/camp/{campId}/item/{itemId}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<Void>> removeItem(@PathVariable Long campId, @PathVariable Long itemId) {
        inventoryService.removeItem(campId, itemId);
        return ResponseEntity.ok(ApiResponse.success("Item removed", null));
    }
}
