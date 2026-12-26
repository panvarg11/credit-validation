package co.edu.cun.creditvalidation.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record CreateApplicationRequest(
        @NotNull(message = "La persona es obligatoria") @Positive(message = "El identificador de persona debe ser positivo") Long personId,
        @NotNull(message = "Los ingresos mensuales son obligatorios") @DecimalMin(value="0.00", message="Los ingresos no pueden ser negativos") @DecimalMax(value="1000000000.00", message="Los ingresos superan el máximo permitido") @Digits(integer=10, fraction=2, message="Formato de ingresos inválido") BigDecimal monthlyIncome,
        @NotNull(message = "Los egresos mensuales son obligatorios") @DecimalMin(value="0.00", message="Los egresos no pueden ser negativos") @DecimalMax(value="1000000000.00", message="Los egresos superan el máximo permitido") @Digits(integer=10, fraction=2, message="Formato de egresos inválido") BigDecimal monthlyExpenses,
        @NotNull(message = "Las personas a cargo son obligatorias") @Min(value=0, message="Las personas a cargo no pueden ser negativas") @Max(value=50, message="Las personas a cargo no pueden superar 50") Integer dependents,
        @NotNull(message = "El monto solicitado es obligatorio") @DecimalMin(value="1.00", message="El monto mínimo es 1 COP") @DecimalMax(value="10000000000.00", message="El monto supera el máximo permitido") @Digits(integer=11, fraction=2, message="Formato de monto inválido") BigDecimal requestedAmount
) {}
