package com.reliefmesh.dto;

import jakarta.validation.constraints.*;

public class FulfillDTO {
    @NotNull public Double quantityToFulfill;
    public String notes;
    public String donorName;
    public String donorContact;

    public FulfillDTO() {}
}
