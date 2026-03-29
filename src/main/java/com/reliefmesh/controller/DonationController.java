package com.reliefmesh.controller;

import com.reliefmesh.dto.*;
import com.reliefmesh.entity.DonationStatus;
import com.reliefmesh.service.DonationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/donations")
public class DonationController {
    private final DonationService donationService;
    public DonationController(DonationService donationService) { this.donationService = donationService; }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DonationResponseDTO>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(donationService.getAllDonations()));
    }
    @GetMapping("/camp/{campId}")
    public ResponseEntity<ApiResponse<List<DonationResponseDTO>>> getByCamp(@PathVariable Long campId) {
        return ResponseEntity.ok(ApiResponse.success(donationService.getDonationsByCamp(campId)));
    }
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<DonationResponseDTO>>> getMyDonations(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(donationService.getMyDonations(userDetails.getUsername())));
    }
    @PostMapping
    public ResponseEntity<ApiResponse<DonationResponseDTO>> create(@Valid @RequestBody DonationCreateDTO dto, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Donation recorded", donationService.createDonation(dto, userDetails.getUsername())));
    }
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<ApiResponse<DonationResponseDTO>> updateStatus(@PathVariable Long id, @RequestParam DonationStatus status) {
        return ResponseEntity.ok(ApiResponse.success(donationService.updateStatus(id, status)));
    }
}
