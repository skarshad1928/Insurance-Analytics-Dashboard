-- ============================================
-- Policy Analysis
-- ============================================

-- How many policies have been issued?
SELECT
    COUNT(policy_id) AS total_policies_issued
FROM policies;

-- What is the distribution of policies by policy type?
SELECT
    policy_type,
    COUNT(policy_id) AS number_of_policies
FROM policies
GROUP BY policy_type;

-- Which policy type generates the highest premium revenue?
SELECT
    policy_type,
    SUM(monthly_premium) AS total_premium_revenue
FROM policies
GROUP BY policy_type
ORDER BY total_premium_revenue DESC
LIMIT 1;

-- Which policy type has the highest average face amount?
SELECT
    policy_type,
    AVG(face_amount) AS average_face_amount
FROM policies
GROUP BY policy_type
ORDER BY average_face_amount DESC
LIMIT 1;

-- How many policies are Active, Lapsed, Cancelled, or Matured?
SELECT
    status,
    COUNT(policy_id) AS number_of_policies
FROM policies
GROUP BY status;

-- Which policies have the highest face amount?
SELECT
    policy_id,
    policy_number,
    policy_type,
    face_amount
FROM policies
ORDER BY face_amount DESC
LIMIT 1;

-- What is the average monthly premium by policy type?
SELECT
    policy_type,
    ROUND(AVG(monthly_premium),2) AS average_monthly_premium
FROM policies
GROUP BY policy_type;

-- Which year had the highest number of policies issued?
SELECT
    YEAR(issue_date) AS policy_year,
    COUNT(policy_id) AS policy_count
FROM policies
GROUP BY YEAR(issue_date)
ORDER BY policy_count DESC
LIMIT 1;

-- Which month has the highest policy issuance?
SELECT
    MONTHNAME(issue_date) AS policy_month,
    COUNT(policy_id) AS policy_count
FROM policies
GROUP BY MONTH(issue_date), MONTHNAME(issue_date)
ORDER BY policy_count DESC
LIMIT 1;

-- What is the average policy term?
SELECT
    ROUND(AVG(term_years),2) AS average_policy_term
FROM policies;