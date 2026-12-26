package co.edu.cun.creditvalidation.validation;

import co.edu.cun.creditvalidation.dto.PersonRequest;
import co.edu.cun.creditvalidation.entity.DocumentType;
import co.edu.cun.creditvalidation.exception.BusinessException;
import java.time.Clock;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class PersonValidator {
    private static final ZoneId BOGOTA = ZoneId.of("America/Bogota");
    private static final Pattern NAME = Pattern.compile("[\\p{L}]+(?:[ '’ -][\\p{L}]+)*");
    private static final Pattern DIGITS = Pattern.compile("\\d{1,10}");
    private static final Pattern PPT = Pattern.compile("\\d{7}");
    private static final Pattern PASSPORT = Pattern.compile("[A-Za-z0-9]{5,20}");
    private static final Pattern ADDRESS = Pattern.compile("[\\p{L}\\p{N} #.,;:'’/()°ºª-]+");
    private final Clock clock;

    public PersonValidator(Clock clock) { this.clock = clock; }

    public ValidatedPerson validate(PersonRequest request) {
        String firstName = normalizeName(request.firstName(), "nombre");
        String lastName = normalizeName(request.lastName(), "apellido");
        String number = request.documentNumber().trim();
        if (request.documentType() == DocumentType.PAS) number = number.toUpperCase(Locale.ROOT);
        boolean validDocument = switch (request.documentType()) {
            case CC, CE -> DIGITS.matcher(number).matches();
            case PPT -> PPT.matcher(number).matches();
            case PAS -> PASSPORT.matcher(number).matches();
        };
        if (!validDocument) throw bad("El número no cumple el formato académico para el tipo de documento");
        validateBirthDate(request.birthDate());
        String address = request.address().trim();
        if (address.length() < 5 || address.length() > 200 || !ADDRESS.matcher(address).matches())
            throw bad("La dirección debe tener entre 5 y 200 caracteres y usar caracteres permitidos");
        String postalCode = request.postalCode() == null || request.postalCode().isBlank() ? null : request.postalCode().trim();
        if (postalCode != null && !postalCode.matches("\\d{6}")) throw bad("El código postal debe tener seis dígitos");
        return new ValidatedPerson(firstName, lastName, number, address, postalCode);
    }

    public void validateBirthDate(LocalDate birthDate) {
        LocalDate today = LocalDate.now(clock.withZone(BOGOTA));
        if (birthDate.isAfter(today)) throw bad("La fecha de nacimiento no puede ser futura");
        int age = Period.between(birthDate, today).getYears();
        if (age < 18 || age > 120) throw bad("La edad debe estar entre 18 y 120 años");
    }

    private String normalizeName(String value, String field) {
        String normalized = value.trim().replaceAll(" +", " ");
        if (normalized.isEmpty() || normalized.length() > 100 || !NAME.matcher(normalized).matches())
            throw bad("El " + field + " debe contener solo letras, espacios, guiones o apóstrofes");
        return normalized;
    }
    private BusinessException bad(String message) { return new BusinessException(HttpStatus.BAD_REQUEST, message); }
    public record ValidatedPerson(String firstName, String lastName, String documentNumber, String address, String postalCode) {}
}
