package co.edu.cun.creditvalidation.dto;

import co.edu.cun.creditvalidation.entity.ApplicationStatus;
import java.math.BigDecimal;
import java.time.Instant;

public record ApplicationResponse(Long id, PersonResponse person, BigDecimal monthlyIncome, BigDecimal monthlyExpenses,
                                  Integer dependents, BigDecimal requestedAmount, ApplicationStatus status, Instant createdAt) {}
