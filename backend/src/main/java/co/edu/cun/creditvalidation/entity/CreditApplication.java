package co.edu.cun.creditvalidation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Index;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
import java.time.Instant;
import org.hibernate.annotations.Check;

@Entity
@Table(name = "credit_applications", uniqueConstraints = @UniqueConstraint(name = "uk_active_application_person", columnNames = "active_person_id"),
        indexes = {@Index(name = "idx_application_person", columnList = "person_id"), @Index(name = "idx_application_created_at", columnList = "created_at")})
@Check(constraints = "(status <> 'ACTIVE' OR (active_person_id IS NOT NULL AND active_person_id = person_id)) AND (status <> 'COMPLETED' OR active_person_id IS NULL)")
public class CreditApplication {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "person_id", nullable = false) private Person person;
    @Column(name = "active_person_id") private Long activePersonId;
    @Column(name = "monthly_income", nullable = false, precision = 13, scale = 2) private BigDecimal monthlyIncome;
    @Column(name = "monthly_expenses", nullable = false, precision = 13, scale = 2) private BigDecimal monthlyExpenses;
    @Column(nullable = false) private Integer dependents;
    @Column(name = "requested_amount", nullable = false, precision = 13, scale = 2) private BigDecimal requestedAmount;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 10) private ApplicationStatus status;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    protected CreditApplication() {}
    public CreditApplication(Person person, BigDecimal monthlyIncome, BigDecimal monthlyExpenses, Integer dependents, BigDecimal requestedAmount) {
        this.person = person; this.activePersonId = person.getId(); this.monthlyIncome = monthlyIncome; this.monthlyExpenses = monthlyExpenses;
        this.dependents = dependents; this.requestedAmount = requestedAmount; this.status = ApplicationStatus.ACTIVE; this.createdAt = Instant.now();
    }
    public Long getId() { return id; }
    public Person getPerson() { return person; }
    public BigDecimal getMonthlyIncome() { return monthlyIncome; }
    public BigDecimal getMonthlyExpenses() { return monthlyExpenses; }
    public Integer getDependents() { return dependents; }
    public BigDecimal getRequestedAmount() { return requestedAmount; }
    public ApplicationStatus getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public void update(BigDecimal monthlyIncome, BigDecimal monthlyExpenses, Integer dependents, BigDecimal requestedAmount) {
        this.monthlyIncome = monthlyIncome; this.monthlyExpenses = monthlyExpenses; this.dependents = dependents; this.requestedAmount = requestedAmount;
    }
}
