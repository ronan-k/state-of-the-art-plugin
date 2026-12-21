# Test smells: signs a test cannot catch a bug

Read this when the mutation check in the main file leaves a doubt, or when reviewing tests someone else wrote. Each smell is paired with the repair.

## The test cannot really fail

- Setup and assertion use the same object or the same builder, so equality is guaranteed. Repair: write the expected value as a literal.
- The expected value is hidden behind a loop, a helper or a factory. Repair: inline it until a reader can check it by eye.
- The only way to go red is a crash, an exception or a missing selector. Repair: assert an outcome, not mere survival.
- It checks no outcome or side effect at all and exists for a coverage figure. Repair: delete it or give it a behaviour to protect.

## The test fails for the wrong things

- It breaks on every intentional change and never on an accidental one. Repair: assert the behaviour that depends on the decision.
- It searches source text, or asserts that a removed symbol stays removed. Repair: run the artefact and assert what it does.
- It would still be meaningful if all your code were deleted and only the library remained. Repair: move the assertion to your boundary contract. If the library once surprised you, keep one narrow test that names the assumption.

## The mock is the subject

- An assertion targets a mock's own marker, or goes red when the mock is taken out. Repair: assert on the real component.
- Mock setup takes more than half the test, or nobody can say why the mock is there ("just to be safe"). Repair: use the real collaborator, or an integration test.
- The real component has methods or fields the fake lacks. Repair: complete the fake from the documented shape, or drop it.
- A production method is called only from test files. Repair: move it to test utilities; ask whether that class owns the resource's lifecycle at all.

## Process smells during the cycle

- You cannot say why the red run failed.
- The test passed on its first run.
- The suite was green for your file and you did not run the rest.
- A failing test scrolled past in the output and is absent from your report.

Any of these means the evidence for the last step is missing: go back to red for that behaviour.
