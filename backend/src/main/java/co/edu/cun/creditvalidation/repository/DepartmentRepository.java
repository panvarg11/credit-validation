package co.edu.cun.creditvalidation.repository;

import co.edu.cun.creditvalidation.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, String> {}
