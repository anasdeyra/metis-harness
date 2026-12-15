## Bug Fix

### Issue Description
Describe the bug, including steps to reproduce if applicable.

### Root Cause
Explain what caused the bug (if known).

### Fix Applied
- **Added:** [List new components, services, endpoints, etc.]
- **Updated:** [List fixed existing files or logic modified]
- **Removed:** [If applicable]

### Test JAM & Screenshots
- [Test Link 1]()
- [Test Link 2]()

### Checklist
- [ ] Functional testing of all flows.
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
> If this fix impacts other codes (Hotel, Flight, Insurance, etc.), notify them before merging.