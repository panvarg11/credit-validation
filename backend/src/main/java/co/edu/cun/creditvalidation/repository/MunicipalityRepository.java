package co.edu.cun.creditvalidation.repository;

import co.edu.cun.creditvalidation.entity.Municipality;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MunicipalityRepository extends JpaRepository<Municipality, String> {
    List<Municipality> findByDepartmentCodeOrderByNameAsc(String departmentCode);
    List<Municipality> findByDepartmentCodeAndDivisionTypeOrderByNameAsc(String departmentCode, String divisionType);
    java.util.Optional<Municipality> findByCodeAndDivisionType(String code, String divisionType);
    long countByDivisionType(String divisionType);
}
