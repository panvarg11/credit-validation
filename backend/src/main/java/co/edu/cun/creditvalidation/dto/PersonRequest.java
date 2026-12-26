package co.edu.cun.creditvalidation.dto;

import co.edu.cun.creditvalidation.entity.DocumentType;
import co.edu.cun.creditvalidation.entity.MaritalStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;

public record PersonRequest(
        @NotNull(message = "El tipo de documento es obligatorio") DocumentType documentType,
        @NotNull(message = "El número de documento es obligatorio") String documentNumber,
        @NotNull(message = "El nombre es obligatorio") String firstName,
        @NotNull(message = "El apellido es obligatorio") String lastName,
        @NotNull(message = "La fecha de nacimiento es obligatoria") LocalDate birthDate,
        @NotNull(message = "La dirección es obligatoria") String address,
        @NotNull(message = "El departamento es obligatorio") @Pattern(regexp = "\\d{2}", message = "Código de departamento inválido") String departmentCode,
        @NotNull(message = "El municipio es obligatorio") @Pattern(regexp = "\\d{5}", message = "Código de municipio inválido") String municipalityCode,
        @NotNull(message = "El estado civil es obligatorio") MaritalStatus maritalStatus,
        @Pattern(regexp = "^$|\\d{6}", message = "El código postal debe tener seis dígitos") String postalCode
) {}
