package com.reliefmesh.dto;

import com.reliefmesh.entity.ResourceCategory;
import com.reliefmesh.entity.UrgencyLevel;
import jakarta.validation.constraints.*;

public class ResourceRequestCreateDTO {
    @NotBlank public String resourceName;
    public ResourceCategory category;
    @NotNull public Double quantityRequested;
    public String unit;
    public String description;
    public UrgencyLevel urgencyLevel;

    public ResourceRequestCreateDTO() {}
}
