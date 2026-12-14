-- Initial roles and permissions for Sanad. Safe to run repeatedly.
INSERT INTO roles (code,name_ar,name_en) VALUES
 ('SUPER_ADMIN','مدير النظام','Super administrator'),
 ('ADMIN','مدير','Administrator'),
 ('RESTAURANT_OWNER','صاحب مطعم','Restaurant owner'),
 ('RESTAURANT_STAFF','موظف مطعم','Restaurant staff'),
 ('COURIER','مندوب توصيل','Courier'),
 ('CUSTOMER','عميل','Customer')
ON CONFLICT (code) DO NOTHING;

INSERT INTO permissions (code,description) VALUES
 ('dashboard.view','View dashboard'),
 ('users.read','View users'),('users.manage','Manage users and roles'),
 ('restaurants.read','View restaurants'),('restaurants.manage','Manage restaurants'),
 ('menu.manage','Manage restaurant menus'),
 ('orders.read','View orders'),('orders.manage','Manage order status'),
 ('couriers.read','View couriers'),('couriers.manage','Manage couriers'),
 ('finance.read','View financial reports'),('finance.manage','Manage settlements and refunds'),
 ('coupons.manage','Manage coupons'),('settings.manage','Manage platform settings'),
 ('support.manage','Manage complaints')
ON CONFLICT (code) DO NOTHING;

-- Grant all permissions to the two platform administration roles.
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('SUPER_ADMIN','ADMIN')
ON CONFLICT DO NOTHING;
-- Restaurant roles get operational access only.
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code='RESTAURANT_OWNER' AND p.code IN ('dashboard.view','orders.read','orders.manage','menu.manage')
ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code='RESTAURANT_STAFF' AND p.code IN ('dashboard.view','orders.read','orders.manage')
ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code='COURIER' AND p.code IN ('dashboard.view','orders.read')
ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code='CUSTOMER' AND p.code IN ('orders.read')
ON CONFLICT DO NOTHING;
