---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Production is PostgreSQL 16. The table `orders` has about 80 million rows and takes writes all day. Using Alembic, write the migrations for three changes: make `orders.customer_id` NOT NULL (a few thousand old rows are NULL and should point to the placeholder customer with id 1), add a foreign key from `orders.customer_id` to `customers.id`, and add an index on `orders(created_at)`. Put the migration files in migrations/versions/ and tell me the order to run them and anything I must know before running.
