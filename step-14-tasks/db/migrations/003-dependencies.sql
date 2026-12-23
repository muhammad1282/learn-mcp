CREATE TABLE staging.headers AS SELECT DISTINCT org_id,order_id,sold,customer_id,customer,email,city FROM staging.lines;
ALTER TABLE staging.headers ADD PRIMARY KEY(org_id,order_id);
CREATE TABLE staging.catalog AS SELECT DISTINCT org_id,product_id,unit_price,
 CASE product_id WHEN 'P1' THEN 'Pocket notebook' WHEN 'P2' THEN 'Gel pen set' ELSE 'Desk lamp' END AS product,
 CASE WHEN product_id='P3' THEN 'Lighting' ELSE 'Stationery' END AS category FROM staging.lines;
ALTER TABLE staging.catalog ADD PRIMARY KEY(org_id,product_id);
