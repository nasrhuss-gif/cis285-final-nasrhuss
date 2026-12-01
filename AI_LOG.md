# AI log

| Stage | Prompt or task given to Codex | Output |
| --- | --- | --- |
| Architecture | Read the starter repository and Prisma schema. Draw the existing components and every Prisma model, enum, and relation in PlantUML. Trace adding an expense through the actual source files. | Architecture and data-model diagrams, plus the request trace in the feature plan. |
| Feature planning | Choose a feature from the brief. Write testable requirements, affected files, API and database details, a UI sketch, and a sequence diagram. Review the plan against the existing Stats implementation. | Monthly budget plan and sequence diagram. The review clarified scope, date semantics, and accessible status text. |
| Implementation | Read the checked-in plan, add the Prisma migration and tRPC procedures, build the Stats card, and add an idempotent demo seed and at least three Jest tests. | Added the budget field, validation, UTC month comparison, editor, Prisma migration, seed, and unit tests. |
| Verification | Run the Jest suite and the TypeScript check, render the diagrams, and exercise the seeded feature in the browser and over tRPC. | Verified saving and reloading, rejection of zero, Stats filter independence, and both status states. Recorded the results in the plan. |
