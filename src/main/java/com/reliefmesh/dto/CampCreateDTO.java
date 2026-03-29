package com.reliefmesh.dto;

import jakarta.validation.constraints.*;

public class CampCreateDTO {
    @NotBlank public String name;
    @NotBlank public String address;
    public String district;
    public String state;
    @NotNull public Double latitude;
    @NotNull public Double longitude;
    public Integer capacity;
    public Integer currentOccupancy;
    public String disasterType;
    public String contactPerson;
    public String contactPhone;
    public Long coordinatorId;

    public CampCreateDTO() {}
}
