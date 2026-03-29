package com.reliefmesh.controller;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.CampStatus;
import com.reliefmesh.service.CampService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/camps")
public class CampController {
    private final CampService campService;
    public CampController(CampService campService) { this.campService = campService; }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CampResponseDTO>>> getAllCamps(@RequestParam(required=false) CampStatus status) {
        return ResponseEntity.ok(ApiResponse.success(status != null ? campService.getCampsByStatus(status) : campService.getAllCamps()));
    }
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<CampResponseDTO>>> getActiveCamps() {
        return ResponseEntity.ok(ApiResponse.success(campService.getActiveCamps()));
    }
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CampResponseDTO>> getCampById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(campService.getCampById(id)));
    }
    @GetMapping("/coordinator/{coordinatorId}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<List<CampResponseDTO>>> getByCoordinator(@PathVariable Long coordinatorId) {
        return ResponseEntity.ok(ApiResponse.success(campService.getCampsByCoordinator(coordinatorId)));
    }
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<CampResponseDTO>> createCamp(@Valid @RequestBody CampCreateDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Camp created", campService.createCamp(dto)));
    }
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<CampResponseDTO>> updateCamp(@PathVariable Long id, @Valid @RequestBody CampCreateDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Camp updated", campService.updateCamp(id, dto)));
    }
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<CampResponseDTO>> updateStatus(@PathVariable Long id, @RequestParam CampStatus status) {
        return ResponseEntity.ok(ApiResponse.success(campService.updateStatus(id, status)));
    }
    @PatchMapping("/{id}/occupancy")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<CampResponseDTO>> updateOccupancy(@PathVariable Long id, @RequestParam Integer occupancy) {
        return ResponseEntity.ok(ApiResponse.success(campService.updateOccupancy(id, occupancy)));
    }
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCamp(@PathVariable Long id) {
        campService.deleteCamp(id);
        return ResponseEntity.ok(ApiResponse.success("Camp deleted", null));
    }
}
