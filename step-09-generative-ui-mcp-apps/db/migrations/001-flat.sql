CREATE SCHEMA staging;
CREATE TABLE staging.flat_sales(org_id text NOT NULL,order_id text NOT NULL, sold date NOT NULL, customer_id text NOT NULL, customer text NOT NULL, email text NOT NULL,city text NOT NULL,products text NOT NULL,quantity int NOT NULL, unit_price numeric(12,2) NOT NULL);
INSERT INTO staging.flat_sales
SELECT 'cedar','SO-'||(1000+i),date '2026-01-01'+i,'C'||(i%4+1),
 (ARRAY['Atlas Market','Harbor Gifts','Orchid Books','North Office'])[i%4+1],
 'buyer'||(i%4+1)||'@example.invalid', CASE WHEN i=0 THEN 'Karachi' ELSE (ARRAY['Lahore','Multan','Islamabad','Quetta'])[i%4+1] END,
 CASE WHEN i%60=0 THEN 'P1,P2' ELSE 'P'||(i%3+1) END,1+i%8,CASE WHEN i%60=0 THEN 8 ELSE (ARRAY[8,12,25])[i%3+1] END
FROM generate_series(0,364) i;
