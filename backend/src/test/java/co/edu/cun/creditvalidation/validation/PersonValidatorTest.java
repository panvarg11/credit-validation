package co.edu.cun.creditvalidation.validation;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import co.edu.cun.creditvalidation.dto.PersonRequest;
import co.edu.cun.creditvalidation.entity.DocumentType;
import co.edu.cun.creditvalidation.entity.MaritalStatus;
import co.edu.cun.creditvalidation.exception.BusinessException;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class PersonValidatorTest {
    private PersonValidator validator;
    @BeforeEach void setUp() { validator = new PersonValidator(Clock.fixed(Instant.parse("2025-01-01T05:00:00Z"), ZoneOffset.UTC)); }

    @Test void acceptsExactlyEighteenYearsInBogota() {
        var result = validator.validate(request("2007-01-01", DocumentType.CC, "001234", "   Ana   María  ", null));
        assertEquals("Ana María", result.firstName());
        assertEquals("001234", result.documentNumber());
    }

    @Test void rejectsOneDayBelowMinimumAge() {
        assertThrows(BusinessException.class, () -> validator.validate(request("2007-01-02", DocumentType.CC, "123", "Ana", null)));
    }

    @Test void acceptsAgeOneHundredTwenty() {
        validator.validate(request("1905-01-01", DocumentType.CE, "123", "Ana", null));
    }

    @Test void rejectsAgeOverOneHundredTwenty() {
        assertThrows(BusinessException.class, () -> validator.validate(request("1903-12-31", DocumentType.CE, "123", "Ana", null)));
    }

    @Test void rejectsFutureBirthDate() {
        assertThrows(BusinessException.class, () -> validator.validate(request("2025-01-02", DocumentType.CC, "123", "Ana", null)));
    }

    @Test void uppercasesPassportBeforeValidation() {
        var result = validator.validate(request("1990-02-03", DocumentType.PAS, "ab123", "O’Neil", "110111"));
        assertEquals("AB123", result.documentNumber());
        assertEquals("110111", result.postalCode());
    }

    @Test void rejectsEmojiInName() {
        assertThrows(BusinessException.class, () -> validator.validate(request("1990-02-03", DocumentType.CC, "123", "Ana🙂", null)));
    }

    @Test void rejectsControlCharactersInsideName() {
        assertThrows(BusinessException.class, () -> validator.validate(request("1990-02-03", DocumentType.CC, "123", "Ana\nMaría", null)));
    }

    private PersonRequest request(String birthDate, DocumentType type, String number, String firstName, String postalCode) {
        return new PersonRequest(type, number, firstName, "Pérez", java.time.LocalDate.parse(birthDate), "Calle 10 # 2-30",
                "11", "11001", MaritalStatus.SINGLE, postalCode);
    }
}
