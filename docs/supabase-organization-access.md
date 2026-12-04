# Supabase organization membership and access

**Project:** KOMAROVA_CORE  
**Organization ID:** `xbiccfghplgmzmrlrljk`  
**Organization dashboard:** https://supabase.com/dashboard/org/xbiccfghplgmzmrlrljk  
**Project UID (canonical):** `KCORE-7F3A6B2E-2026-0001`

## Confirmed organization members

The Supabase Dashboard team page was supplied by the project owner on 2026-11-30 and shows exactly two members:

| Email | Organization role | Dashboard label | Action shown |
|---|---|---|---|
| `alexsandr.komaov@gmail.com` | Owner | «Ты» | «Покинуть команду» |
| `alexsandr.komarov1@gmail.com` | Developer | — | `Manage access` |

The email spellings above are intentional and must not be normalized or silently corrected. In particular, `komaov` is not `komarov`.

## Access interpretation

- `alexsandr.komaov@gmail.com` is the organization owner.
- `alexsandr.komarov1@gmail.com` is an organization Developer member.
- The Developer role is not equivalent to organization ownership. Effective permissions remain subject to Supabase role and project-level access controls.
- The dashboard shows two organization members. This does not by itself prove that both users have identical permissions on every project.

The owner-provided team view labels the page «Команда», shows the «Пригласить участников» action, the MFA column, and a total of two members. The row action labels above are recorded as displayed UI text only; they are not treated as a complete permission specification.

## MFA status

The supplied dashboard text includes an MFA column heading but does not include the values for either member. MFA enrollment/status is therefore **unknown and must be checked in the Supabase Dashboard**. Do not mark MFA as enabled or disabled based on the available information.

## Operational rules

1. Preserve the two email addresses exactly as recorded above.
2. Do not change member roles, invite or remove members, or alter access without explicit owner approval.
3. Do not store passwords, access tokens, recovery codes, service-role keys, or other credentials in this repository.
4. Re-check the dashboard before making future access-control changes; this document is a dated record, not a live membership API.
5. The canonical project UID remains `KCORE-7F3A6B2E-2026-0001`; never replace it with a Supabase project ref.

## Evidence and verification boundary

- Evidence: owner-provided text copied from the Supabase Dashboard page «Команда» on 2026-11-30.
- The connected Supabase API integration did not expose an organization-member/MFA listing endpoint during this check. Membership and role values above are recorded from the supplied dashboard evidence, not independently re-fetched through the API.
- The organization contains multiple Supabase projects. Membership in the organization must not be confused with confirmation that the separate UID-named project `rwxpuskxjwkzvgymfvdf` is accessible to every member.


## Separate UID-named Supabase project and GitHub integration

The project owner identifies `rwxpuskxjwkzvgymfvdf` as the separate Supabase project whose display name was set to the canonical UID `KCORE-7F3A6B2E-2026-0001`.

- Project dashboard: https://supabase.com/dashboard/project/rwxpuskxjwkzvgymfvdf
- Its organization association is **not independently verified** by the currently connected Supabase API; a project read returned a permission error. Do not infer its organization from this membership record.
- Do not confuse this project ref with the organization ID `xbiccfghplgmzmrlrljk`, or with the other projects previously visible through the connector.
- The owner supplied a GitHub authorization callback for this project's GitHub integration on 2026-11-30. The callback's `code` and `state` values are intentionally excluded from repository documentation.
- OAuth callback receipt is not proof that the repository connection was enabled. See [Supabase GitHub integration record](supabase-github-integration.md) for the safe verification checklist.
