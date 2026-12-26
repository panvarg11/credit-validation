package co.edu.cun.creditvalidation.catalog;

import co.edu.cun.creditvalidation.dto.DepartmentResponse;
import co.edu.cun.creditvalidation.dto.MunicipalityResponse;
import co.edu.cun.creditvalidation.repository.DepartmentRepository;
import co.edu.cun.creditvalidation.repository.MunicipalityRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {
    private final DepartmentRepository departments;
    private final MunicipalityRepository municipalities;
    public CatalogService(DepartmentRepository departments, MunicipalityRepository municipalities) { this.departments = departments; this.municipalities = municipalities; }
    @Transactional(readOnly = true)
    public List<DepartmentResponse> departments() { return departments.findAll().stream().sorted((a,b) -> a.getName().compareToIgnoreCase(b.getName())).map(d -> new DepartmentResponse(d.getCode(), d.getName())).toList(); }
    @Transactional(readOnly = true)
    public List<MunicipalityResponse> municipalities(String departmentCode) {
        return municipalities.findByDepartmentCodeAndDivisionTypeOrderByNameAsc(departmentCode, "Municipio").stream()
                .map(m -> new MunicipalityResponse(m.getCode(), m.getName(), m.getDepartment().getCode())).toList();
    }
}
