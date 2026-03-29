package com.reliefmesh.dto;

import com.reliefmesh.entity.ResourceCategory;
import jakarta.validation.constraints.*;

public class DonationCreateDTO {
    @NotNull public Long campId;
    public Long requestId;
    @NotBlank public String resourceName;
    public ResourceCategory category;
    @NotNull public Double quantity;
    public String unit;
    public String donorName;
    public String donorContact;
    public String notes;

    public DonationCreateDTO() {}
}
