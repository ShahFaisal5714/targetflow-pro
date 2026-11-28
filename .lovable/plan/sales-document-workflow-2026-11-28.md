# Sales document workflow

## Outcome

Make the requested sequence usable with saved records: Quotation → Proforma Tax Invoice → Sales Order → one or more Delivery Orders (including partial quantities) → Tax Invoice, with a customer Statement of Account.

## Work

- Keep the existing quotation-to-proforma conversion and connect proforma records to saved sales orders.
- Replace the mock Sales Orders list with company-scoped saved orders, and add company-prefixed numbering.
- Let each sales order create multiple delivery orders while limiting each delivery quantity to the remaining undelivered amount.
- Create a tax invoice from delivered quantities, linked to its delivery order, and prevent billing the same delivery twice.
- Add a Statement of Account page by customer, with invoice totals, recorded payments, remaining balances, and PDF export/print.
- Add the page to navigation and retain the current company context and access rules.

## Technical notes

- Add the sales-orders table and nullable relationship fields for sales orders and delivery orders on existing delivery-order and invoice rows. Apply owner-scoped access and required grants in the same migration.
- Statements will use the existing invoice `paid_amount`; the app does not currently store payment events with their individual dates.
- Verify with the project checks and an authenticated end-to-end workflow where a usable session is available.