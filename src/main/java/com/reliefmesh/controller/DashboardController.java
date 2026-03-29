package com.reliefmesh.controller;

import com.reliefmesh.dto.*;
import com.reliefmesh.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;
    public DashboardController(DashboardService dashboardService) { this.dashboardService = dashboardService; }

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<DashboardStatsDTO>> getPublicStats() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getStats()));
    }
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsDTO>> getStats() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getStats()));
    }
}
