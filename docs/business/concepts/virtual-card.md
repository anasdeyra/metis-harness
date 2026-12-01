# Virtual card

A **virtual card** is a single-use payment card the platform creates, for the
amount to pay, to pay the airline at issuance. The agent clicks one button; the
airline sees an ordinary card payment. Two providers exist: **TPP** (Tourcom
Payment Platform) and **BNP** (Worldline Virtual Card Engine, "VCE").

## Common rules

- **When the card is made.** Choosing a virtual card at checkout books without
  payment (Transavia: hold). The card is generated in the dossier, at
  "Émettre" (LOC-304). VY is not offered at checkout (no hold without payment).
- **Amount.** The amount the airline will charge: the airline quote when one
  exists (card fees included), otherwise flight + services. A card generated
  for another amount is invalidated when the order amount changes.
- **Right.** `user.can_create_virtual_card` ("Peut créer une carte virtuelle
  (TPP, BNP)"), set in the back office. Both providers use it.
- **Exclusions.** SQ (requires 3-D Secure, which virtual cards lack); NDC[X]
  when the sales point is not `Amadeus-3ds-exempt`; any travel policy that
  restricts payment.
- An agency can have both providers active. Neither is preselected: the default
  payment mode does not change.

## TPP

- Eligible airlines: a fixed list in `front-reservation/app/utils/tpp-shared.ts`.
- Card created by the front-reservation Nuxt server; the card is stored
  encrypted in `pnr.EnrollmentStatusText` with `isTppVirtualCard`.
- No lifecycle: no deactivation, no modification.

## BNP (V1, aerial only)

- **Who:** TA mode only (not OBT/SBT). Sales point configured with
  `BNP Client ID`, `BNP Client Secret` (encrypted at rest, never sent back to the
  browser) and `BNP Compte carte` (the agency's BNP card account reference).
- **Airlines:** every airline, except the common exclusions and **Amadeus
  classic GDS PNRs** (the card is only accepted at booking there; issuance sends
  no form of payment).
- **Card:** one card per PNR, one authorization, amount in euros, valid 7 days
  (`BNP_VCE_VALIDITY_DAYS`). References sent to BNP: dossier, PNR, traveler;
  applicant: the agent.
- **Storage:** the browser only receives the BNP reference, the last 4 digits
  and the card encrypted with the API key. The card then travels as a **saved
  card**, so every airline that accepts saved cards works unchanged.
  `pnr.virtualCard` keeps the trace (provider, BNP reference, last 4, amount,
  date, agent, status), never the number or CVV. Saving any other payment on the
  dossier clears it.
- **No lifecycle in V1:** no deactivation (an unused or regenerated card stays
  open at BNP), no amount modification. BNP caps the number of open unused cards
  per account (error 103).
- **Errors:** BNP refusals are shown to the agent as plain messages (ceiling
  exceeded, too many open cards, account inactive, mother card expired, missing
  reference, BNP unavailable).
- Code: `api-aerial/src/services/BNP/vce.service.js`,
  `api-aerial/src/controllers/BNP/card.controller.js` (`POST /BNP/card/generate`),
  `front-reservation/app/utils/payment/bnpVirtualCard.ts`,
  `api-dashboard/src/services/attribut.service.js`.

### Open with BNP ⚠️

Exact names of mandatory references, single use allowed by the contract, amount
in cents (per spec, to confirm in sandbox), refunds to a used or expired card,
foreign-currency tolerance, final status names, one API access for Tourcom or
one per agency.
