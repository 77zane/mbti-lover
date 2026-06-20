// Test-facing entry: in-memory adapters that let consumers (e.g. @mbti/client's
// integration tests) build a fully working app via DI without D1 or workerd.
export { InMemoryTargetRepository } from "./adapters/db/in-memory-target-repository";
