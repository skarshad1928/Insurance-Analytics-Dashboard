-- ============================================
-- Combined Business Analysis
-- ============================================

-- Which customers contribute the highest premium revenue?
SELECT
    c.customer_id,
    c.first_name,
    c.last_name,
    SUM(pp.amount) AS total_premium_revenue
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
INNER JOIN premium_payments pp
ON p.policy_id = pp.policy_id
WHERE pp.status = 'Paid'
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY total_premium_revenue DESC
LIMIT 1;

-- Which customer has the highest total insured amount?
SELECT
    c.customer_id,
    c.first_name,
    c.last_name,
    SUM(p.face_amount) AS total_insured_amount
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY total_insured_amount DESC
LIMIT 1;

-- Which city generates the highest premium revenue?
SELECT
    c.city,
    SUM(pp.amount) AS total_premium_revenue
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
INNER JOIN premium_payments pp
ON p.policy_id = pp.policy_id
WHERE pp.status = 'Paid'
GROUP BY c.city
ORDER BY total_premium_revenue DESC
LIMIT 1;

-- Which state has the highest average policy value?
-- (Run only if the customers table contains a state column.)
SELECT
    c.state,
    ROUND(AVG(p.face_amount), 2) AS average_policy_value
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
GROUP BY c.state
ORDER BY average_policy_value DESC
LIMIT 1;

-- Which policy type is most popular among smokers?
SELECT
    p.policy_type,
    COUNT(p.policy_id) AS policy_count
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
WHERE c.smoker = 'Yes'
GROUP BY p.policy_type
ORDER BY policy_count DESC
LIMIT 1;

-- Which agent sells the most Whole Life policies?
SELECT
    a.agent_id,
    a.first_name,
    a.last_name,
    COUNT(p.policy_id) AS whole_life_policies
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
WHERE p.policy_type = 'Whole Life'
GROUP BY a.agent_id, a.first_name, a.last_name
ORDER BY whole_life_policies DESC
LIMIT 1;

-- Which region generates the highest premium income?
SELECT
    a.region,
    SUM(pp.amount) AS total_premium_income
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
INNER JOIN premium_payments pp
ON p.policy_id = pp.policy_id
WHERE pp.status = 'Paid'
GROUP BY a.region
ORDER BY total_premium_income DESC
LIMIT 1;

-- Which customers have multiple active policies?
SELECT
    c.customer_id,
    c.first_name,
    c.last_name,
    COUNT(p.policy_id) AS active_policies
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
WHERE p.status = 'Active'
GROUP BY c.customer_id, c.first_name, c.last_name
HAVING COUNT(p.policy_id) > 1;

-- Which policies have never received a premium payment?
SELECT
    p.policy_id,
    p.policy_number,
    p.policy_type
FROM policies p
LEFT JOIN premium_payments pp
ON p.policy_id = pp.policy_id
WHERE pp.payment_id IS NULL;

-- Which agents have customers with cancelled policies?
SELECT DISTINCT
    a.agent_id,
    a.first_name,
    a.last_name
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
WHERE p.status = 'Cancelled';