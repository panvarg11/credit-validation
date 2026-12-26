package co.edu.cun.creditvalidation.dto;

import co.edu.cun.creditvalidation.entity.MaritalStatus;
import java.time.LocalDate;

public record PersonResponse(Long id, String documentType, String documentNumber, String firstName, String lastName,
                             LocalDate birthDate, String address, String departmentCode, String departmentName,
                             String municipalityCode, String municipalityName, MaritalStatus maritalStatus, String postalCode) {}
