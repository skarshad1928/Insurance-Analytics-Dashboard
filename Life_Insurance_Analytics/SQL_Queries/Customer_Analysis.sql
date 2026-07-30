-- ============================================
-- Customer Analysis
-- ============================================

-- How many total customers are in the database?
SELECT
    COUNT(customer_id) AS total_customers
FROM customers;

-- How many active customers currently own at least one policy?
SELECT
    COUNT(DISTINCT customer_id) AS active_customers
FROM policies
WHERE status = 'Active';

-- How many customers own multiple policies?
SELECT
    customer_id,
    COUNT(policy_id) AS number_of_policies
FROM policies
GROUP BY customer_id
HAVING COUNT(policy_id) > 1;

-- Which customers have the highest total insured amount?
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

-- What is the gender distribution of customers?
SELECT
    gender,
    COUNT(customer_id) AS customer_count
FROM customers
GROUP BY gender;

-- Which cities have the highest number of customers?
SELECT
    city,
    COUNT(customer_id) AS customer_count
FROM customers
GROUP BY city
ORDER BY customer_count DESC
LIMIT 1;

-- Which states contribute the most policyholders?
-- (Use this query only if your customers table contains a state column.)
SELECT
    state,
    COUNT(customer_id) AS policyholders
FROM customers
GROUP BY state
ORDER BY policyholders DESC
LIMIT 1;

-- What is the age-group distribution of customers?
SELECT
    CASE
        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) < 18 THEN 'Below 18'
        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 18 AND 25 THEN '18-25'
        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 26 AND 35 THEN '26-35'
        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 36 AND 45 THEN '36-45'
        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 46 AND 60 THEN '46-60'
        ELSE 'Above 60'
    END AS age_group,
    COUNT(customer_id) AS customer_count
FROM customers
GROUP BY age_group
ORDER BY age_group;

-- How many smokers vs. non-smokers purchased policies?
SELECT
    c.smoker,
    COUNT(DISTINCT c.customer_id) AS customer_count
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
GROUP BY c.smoker;

-- Which customers have never made a premium payment?
SELECT DISTINCT
    c.customer_id,
    c.first_name,
    c.last_name
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
LEFT JOIN premium_payments pp
ON p.policy_id = pp.policy_id
WHERE pp.payment_id IS NULL;