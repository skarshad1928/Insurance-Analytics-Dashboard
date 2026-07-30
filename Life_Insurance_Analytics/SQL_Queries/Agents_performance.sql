-- Agent Performance
desc policies;
desc agents;
-- How many policies has each agent sold?
select agent_id,count(Distinct policy_number) as policy_count from policies group by agent_id;
-- Which agent sold the highest number of policies?
select agent_id,count(Distinct policy_number) as policy_count from policies group by agent_id order by policy_count desc limit 1;
-- Which agent generated the highest premium revenue?
select agent_id,sum(monthly_premium) as total_premium from policies group by agent_id order by total_premium desc limit 1;
-- Which agent manages the highest insured value?
select agent_id,sum(face_amount) as total_insurance from policies group by agent_id order by total_insurance desc limit 1;
-- Which region has the most active agents?
select region,count(distinct agent_id) as agents_count from agents  group by region order by agents_count desc limit 1;
-- Which region generated the highest number of policy sales?
SELECT
    a.region,
    COUNT(p.policy_id) AS number_of_policies
FROM policies p
INNER JOIN agents a
ON p.agent_id = a.agent_id
GROUP BY a.region;
-- Which agent has the highest average policy value?
SELECT
    a.agent_id,
    a.first_name,
    a.last_name,
    AVG(p.face_amount) AS average_policy_value
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
GROUP BY a.agent_id, a.first_name, a.last_name
ORDER BY average_policy_value DESC
LIMIT 1;

-- Which agents have sold policies to the most unique customers?
SELECT
    a.agent_id,
    a.first_name,
    a.last_name,
    COUNT(DISTINCT p.customer_id) AS unique_customers
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
GROUP BY a.agent_id, a.first_name, a.last_name
ORDER BY unique_customers DESC
LIMIT 1;

-- Which agents have the highest percentage of active policies?
SELECT
    a.agent_id,
    a.first_name,
    a.last_name,
    ROUND(
        SUM(CASE WHEN p.status = 'Active' THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
        2
    ) AS active_policy_percentage
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
GROUP BY a.agent_id, a.first_name, a.last_name
ORDER BY active_policy_percentage DESC
LIMIT 1;

-- Which agents have the most cancelled policies?
SELECT
    a.agent_id,
    a.first_name,
    a.last_name,
    COUNT(*) AS cancelled_policies
FROM agents a
INNER JOIN policies p
ON a.agent_id = p.agent_id
WHERE p.status = 'Cancelled'
GROUP BY a.agent_id, a.first_name, a.last_name
ORDER BY cancelled_policies DESC
LIMIT 1;

-- Premium Payment Analysis

-- Total premium collected
SELECT
    SUM(amount) AS total_premium_collected
FROM premium_payments
WHERE status = 'Paid';

-- Average premium payment
SELECT
    ROUND(AVG(amount), 2) AS average_premium_payment
FROM premium_payments
WHERE status = 'Paid';

-- Total successful premium payments
SELECT
    COUNT(payment_id) AS successful_payments
FROM premium_payments
WHERE status = 'Paid';

-- Which payment method is used the most?
SELECT
    payment_method,
    COUNT(payment_id) AS payment_count
FROM premium_payments
GROUP BY payment_method
ORDER BY payment_count DESC
LIMIT 1;

-- Which month collected the highest premium?
SELECT
    MONTHNAME(payment_date) AS payment_month,
    SUM(amount) AS total_premium_collected
FROM premium_payments
WHERE status = 'Paid'
GROUP BY MONTH(payment_date), MONTHNAME(payment_date)
ORDER BY total_premium_collected DESC
LIMIT 1;

-- Which policy has received the highest premium amount?
SELECT
    policy_id,
    SUM(amount) AS total_premium_paid
FROM premium_payments
WHERE status = 'Paid'
GROUP BY policy_id
ORDER BY total_premium_paid DESC
LIMIT 1;

-- Which customers missed premium payments?
SELECT DISTINCT
    c.customer_id,
    c.first_name,
    c.last_name
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
INNER JOIN premium_payments pp
ON p.policy_id = pp.policy_id
WHERE pp.status = 'Missed';

-- Payment status distribution
SELECT
    status,
    COUNT(payment_id) AS payment_count
FROM premium_payments
GROUP BY status;

-- Which year collected the highest premium?
SELECT
    YEAR(payment_date) AS payment_year,
    SUM(amount) AS total_premium_collected
FROM premium_payments
WHERE status = 'Paid'
GROUP BY YEAR(payment_date)
ORDER BY total_premium_collected DESC
LIMIT 1;

-- Which customer has paid the highest premium amount?
SELECT
    c.customer_id,
    c.first_name,
    c.last_name,
    SUM(pp.amount) AS total_paid
FROM customers c
INNER JOIN policies p
ON c.customer_id = p.customer_id
INNER JOIN premium_payments pp
ON p.policy_id = pp.policy_id
WHERE pp.status = 'Paid'
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY total_paid DESC
LIMIT 1;