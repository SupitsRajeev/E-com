-- Runs once, on first start of an empty Postgres volume.
-- Medusa (commerce) and Payload (editorial content) each get their own
-- database so their migrations never collide; both live on one server.
CREATE DATABASE commerce_cms OWNER commerce;
CREATE DATABASE commerce_test OWNER commerce;
