package com.reliefmesh.controller;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.RequestStatus;
import com.reliefmesh.entity.UrgencyLevel;
import com.reliefmesh.service.ResourceRequestService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/requests")
public class ResourceRequestController {
    private final ResourceRequestService requestService;
    public ResourceRequestController(ResourceRequestService requestService) { this.requestService = requestService; }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<ResourceRequestResponseDTO>>> getAllActive() {
        return ResponseEntity.ok(ApiResponse.success(requestService.getAllActive()));
    }
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ResourceRequestResponseDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(requestService.getById(id)));
    }
    @GetMapping("/camp/{campId}")
    public ResponseEntity<ApiResponse<List<ResourceRequestResponseDTO>>> getByCamp(@PathVariable Long campId) {
        return ResponseEntity.ok(ApiResponse.success(requestService.getAllByCamp(campId)));
    }
    @GetMapping("/camp/{campId}/active")
    public ResponseEntity<ApiResponse<List<ResourceRequestResponseDTO>>> getActiveByCamp(@PathVariable Long campId) {
        return ResponseEntity.ok(ApiResponse.success(requestService.getActiveByCamp(campId)));
    }
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<List<ResourceRequestResponseDTO>>> getByStatus(@PathVariable RequestStatus status) {
        return ResponseEntity.ok(ApiResponse.success(requestService.getByStatus(status)));
    }
    @GetMapping("/urgency/{level}")
    public ResponseEntity<ApiResponse<List<ResourceRequestResponseDTO>>> getByUrgency(@PathVariable UrgencyLevel level) {
        return ResponseEntity.ok(ApiResponse.success(requestService.getByUrgency(level)));
    }
    @PostMapping("/camp/{campId}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<ResourceRequestResponseDTO>> createRequest(
            @PathVariable Long campId, @Valid @RequestBody ResourceRequestCreateDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Request created",
                requestService.createRequest(campId, dto, userDetails.getUsername())));
    }
    @PostMapping("/{id}/fulfill")
    public ResponseEntity<ApiResponse<ResourceRequestResponseDTO>> fulfillRequest(
            @PathVariable Long id, @Valid @RequestBody FulfillDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Fulfilled",
                requestService.fulfillRequest(id, dto, userDetails.getUsername())));
    }
    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<ResourceRequestResponseDTO>> cancelRequest(
            @PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Cancelled",
                requestService.cancelRequest(id, userDetails.getUsername())));
    }
}
