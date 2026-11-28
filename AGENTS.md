# Project architecture rules

- Keep sales-document persistence in domain hooks and build each next-stage record from its saved parent; keep customer statements as a separate company-scoped page so lineage and financial summaries stay clear.