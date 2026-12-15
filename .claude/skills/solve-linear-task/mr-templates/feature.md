## Feature

### Overview
Briefly describe the new feature or functionality being added.

### Changes Made
- **Added:** [List new components, services, endpoints, etc.]
- **Updated:** [List existing files or logic modified]
- **Removed:** [If applicable]

### Implementation Details
Explain the technical approach, architecture decisions, or key logic implemented.

### Test JAM & Screenshots
- [Test Link 1]()
- [Test Link 2]()

### Testing Checklist
- [ ] Functional testing of all user flows.
- [ ] Unit tests added/updated.
- [ ] API responses validated.
- [ ] UI/UX validated across scenarios.
- [ ] Edge cases and error handling tested.

### ⚠️ Regression risk (priorité n°1 — be explicit)
- [ ] **Adjacent workflows** potentially impacted (other airlines, hotel/car/rail, post-booking, SBT): ______
- [ ] These workflows are **re-tested** OR **covered by an automated test** (which one): ______
- [ ] **Shared / per-airline logic** touched? If yes, variants verified: ______
- [ ] AI "regression-risk" review read and addressed
- [ ] Backward compatible (DB migration / API response shape / inputs): yes / n/a

# Additional Notes
> **Notice:**  
> If this feature impacts other codes (Hotel, Flight, Insurance, etc.), notify them before merging.