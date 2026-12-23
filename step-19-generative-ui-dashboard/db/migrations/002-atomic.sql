CREATE TABLE staging.lines AS
SELECT org_id,order_id,sold,customer_id,customer,email,city,product_id,quantity,
 CASE WHEN product_id='P2' THEN 12 ELSE unit_price END AS unit_price
FROM staging.flat_sales CROSS JOIN LATERAL unnest(string_to_array(products,',')) product_id;
ALTER TABLE staging.lines ADD PRIMARY KEY(org_id,order_id,product_id);
