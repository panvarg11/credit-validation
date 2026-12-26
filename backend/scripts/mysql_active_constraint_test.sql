INSERT IGNORE INTO credit_applications
    (person_id, active_person_id, monthly_income, monthly_expenses, dependents, requested_amount, status, created_at)
SELECT id, NULL, 0, 0, 0, 1, 'ACTIVE', CURRENT_TIMESTAMP(6)
FROM people
ORDER BY id DESC
LIMIT 1;

SHOW WARNINGS;
SELECT COUNT(*) AS applications_after_invalid_insert FROM credit_applications;
