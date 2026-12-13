# PostgreSQL domain invariants

`schema.prisma` describes the relational model, but Prisma schema fields alone do not enforce every arithmetic invariant. `scripts/database/POSTGRESQL_DOMAIN_INVARIANTS.sql` contains additional PostgreSQL `CHECK` constraints for inventory, order totals, payment amounts, price periods, gift-card balances, coupon limits and related quantities.

The SQL is **not a standalone bootstrap migration**. First generate and review the initial Prisma migration from the complete schema, then add these constraints into that migration (or into a subsequent reviewed migration) before applying it to a shared environment. Do not apply the script twice; it currently uses explicit constraint names rather than idempotent conditional DDL.

Important constraints:

- Inventory cannot become negative or have more units reserved/quarantined than on-hand.
- Every inventory movement must change at least one balance dimension.
- Price records cannot have negative amounts or invalid effective windows.
- Order total must reconcile to subtotal minus discount plus shipping and tax.
- Gift-card remaining balance cannot exceed the initially issued value.

The Prisma schema and SQL should be changed together and validated with PostgreSQL integration tests. This repository has not yet generated or run the migration because Prisma dependencies and a PostgreSQL runtime were not available in the build environment.
