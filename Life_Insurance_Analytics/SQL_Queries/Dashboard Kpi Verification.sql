-- ============================================
-- Dashboard KPI Verification
-- ============================================
use Life_insurance_Db;
-- Does the Total Customers card match the actual customer count?
SELECT
    COUNT(customer_id) AS total_customers
FROM customers;

-- Does the Total Policies card equal the total number of policy records?
SELECT
    COUNT(policy_id) AS total_policies
FROM policies;

-- Does the Total Premium Collected card match the sum of all successful payments?
SELECT
    SUM(amount) AS total_premium_collected
FROM premium_payments
WHERE status = 'Paid';

-- Does the Active Policies card match the count of active policies?
SELECT
    COUNT(policy_id) AS active_policies
FROM policies
WHERE status = 'Active';

-- Does the Policy Type chart total equal the Total Policies KPI?
SELECT
    policy_type,
    COUNT(policy_id) AS policy_count
FROM policies
GROUP BY policy_type;

-- Does the Region chart total equal the overall policy count?
SELECT
    a.region,
    COUNT(p.policy_id) AS policy_count
FROM policies p
INNER JOIN agents a
ON p.agent_id = a.agent_id
GROUP BY a.region;

-- Does the Payment Status chart total equal the total payment records?
SELECT
    status,
    COUNT(payment_id) AS payment_count
FROM premium_payments
GROUP BY status;

-- Does the Agent Performance table total match the total policies sold?
SELECT
    a.agent_id,
    a.first_name,
    a.last_name,
    COUNT(p.policy_id) AS policies_sold
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
GROUP BY a.agent_id, a.first_name, a.last_name;


-- Do monthly premium totals match the yearly total?
SELECT
    YEAR(payment_date) AS payment_year,
    MONTHNAME(payment_date) AS payment_month,
    SUM(amount) AS monthly_premium_total
FROM premium_payments
WHERE status = 'Completed'
GROUP BY YEAR(payment_date), MONTH(payment_date), MONTHNAME(payment_date)
ORDER BY payment_year, MONTH(payment_date);

-- Yearly premium totals (compare with the sum of monthly totals)
SELECT
    YEAR(payment_date) AS payment_year,
    SUM(amount) AS yearly_premium_total
FROM premium_payments
WHERE status = 'Completed'
GROUP BY YEAR(payment_date)
ORDER BY payment_year;

-- Does every dashboard visual reconcile with the underlying database totals?
SELECT
    (SELECT COUNT(customer_id) FROM customers) AS total_customers,
    (SELECT COUNT(policy_id) FROM policies) AS total_policies,
    (SELECT COUNT(payment_id) FROM premium_payments) AS total_payments,
    (SELECT SUM(amount)
     FROM premium_payments
     WHERE status = 'Completed') AS total_premium_collected,
    (SELECT COUNT(policy_id)
     FROM policies
     WHERE status = 'Active') AS active_policies;