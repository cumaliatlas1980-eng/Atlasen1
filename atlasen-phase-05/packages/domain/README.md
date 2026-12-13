# Domain primitives

Pure business rules live here. This package must not depend on HTTP, NestJS, a database driver, or UI code. Amounts are always integer minor units (`bigint`); percentages use basis points (1,000 = 10%).

The first rules cover money arithmetic, multi-warehouse stock availability, checkout quote arithmetic, and anti-abuse validation for referral offers. Persistence and concurrency controls belong to transactional application services, not these pure functions.
