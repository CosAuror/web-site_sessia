// Updated Neo4j Product Graph Schema (v2)
CREATE CONSTRAINT product_id_unique IF NOT EXISTS FOR (p:Product) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT brand_name_unique IF NOT EXISTS FOR (b:Brand) REQUIRE b.name IS UNIQUE;
CREATE CONSTRAINT supplier_name_unique IF NOT EXISTS FOR (s:Supplier) REQUIRE s.name IS UNIQUE;
CREATE CONSTRAINT category_name_unique IF NOT EXISTS FOR (c:Category) REQUIRE c.name IS UNIQUE;

// Nodes: Category, Product, Brand, Supplier, RelatedProduct (or Product)-[:RELATED_TO {type: 'ANALOG'|'ACCESSORY'|'UPGRADE'}]->(Product)
MERGE (c:Category {name: 'Electronics'})
MERGE (b:Brand {name: 'NordicAudio'})
MERGE (s:Supplier {name: 'BalticSupply'})
MERGE (p1:Product {id: 'SKU-101', name: 'Studio Monitor X1', in_stock: true, price: 249.00})
MERGE (p2:Product {id: 'SKU-102', name: 'Studio Monitor X1-Lite', in_stock: true, price: 179.00})
MERGE (p1)-[:IN_CATEGORY]->(c)
MERGE (p2)-[:IN_CATEGORY]->(c)
MERGE (p1)-[:MADE_BY]->(b)
MERGE (p2)-[:MADE_BY]->(b)
MERGE (p1)-[:SUPPLIED_BY]->(s)
MERGE (p2)-[:SUPPLIED_BY]->(s)
MERGE (p1)-[:ANALOG_FOR {similarity: 0.91}]->(p2);
