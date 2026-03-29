package com.reliefmesh.dto;

import com.reliefmesh.entity.ResourceCategory;
import jakarta.validation.constraints.*;

public class InventoryCreateDTO {
    @NotBlank public String resourceName;
    public ResourceCategory category;
    @NotNull public Double quantity;
    public String unit;
    public Double minimumThreshold;

    public InventoryCreateDTO() {}
}
