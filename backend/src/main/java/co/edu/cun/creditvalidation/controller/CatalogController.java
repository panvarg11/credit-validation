package co.edu.cun.creditvalidation.controller;

import co.edu.cun.creditvalidation.dto.DepartmentResponse;
import co.edu.cun.creditvalidation.dto.MunicipalityResponse;
import co.edu.cun.creditvalidation.dto.MaritalStatusResponse;
import co.edu.cun.creditvalidation.dto.DocumentTypeResponse;
import co.edu.cun.creditvalidation.entity.DocumentType;
import co.edu.cun.creditvalidation.entity.MaritalStatus;
import co.edu.cun.creditvalidation.catalog.CatalogService;
import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/catalogs")
public class CatalogController {
    private final CatalogService service;
    public CatalogController(CatalogService service) { this.service = service; }
    @GetMapping("/departments") @Operation(summary = "Consultar departamentos")
    public List<DepartmentResponse> departments() { return service.departments(); }
    @GetMapping("/departments/{departmentCode}/municipalities") @Operation(summary = "Consultar municipios de un departamento")
    public List<MunicipalityResponse> municipalities(@PathVariable String departmentCode) { return service.municipalities(departmentCode); }
    @GetMapping("/marital-statuses") @Operation(summary = "Consultar estados civiles y etiquetas en español")
    public List<MaritalStatusResponse> maritalStatuses() {
        return java.util.Arrays.stream(MaritalStatus.values()).map(status -> new MaritalStatusResponse(status.name(), switch (status) {
            case SINGLE -> "Soltero/a"; case MARRIED -> "Casado/a"; case COMMON_LAW -> "Unión libre";
            case DIVORCED -> "Divorciado/a"; case WIDOWED -> "Viudo/a"; case SEPARATED -> "Separado/a";
        })).toList();
    }
    @GetMapping("/document-types") @Operation(summary = "Consultar tipos académicos de identificación")
    public List<DocumentTypeResponse> documentTypes() {
        return java.util.Arrays.stream(DocumentType.values()).map(type -> new DocumentTypeResponse(type.name(), switch (type) {
            case CC -> "Cédula de ciudadanía"; case CE -> "Cédula de extranjería";
            case PPT -> "Permiso por Protección Temporal"; case PAS -> "Pasaporte";
        })).toList();
    }
}
