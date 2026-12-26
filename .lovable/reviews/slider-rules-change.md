# Proposed `docs/AI-RULES.md` change — Homepage Slider Management

**Nothing has been changed.** This is the exact text for your approval.

## What needs authorizing, and what does not

| Part of the feature | Rule today | Needs a rule edit? |
|---|---|---|
| Create `public.homepage_slides` table | Level 3 forbidden: "Writing to the production database (… schema changes)" | **Yes** |
| Add RLS policies on that table | Level 3 forbidden: "…changing authentication or row-level security" | **Yes** |
| Insert the 3 current slides as rows | Level 3 forbidden: "Writing to the production database (insert…)" | **Yes** |
| Admin delete of a slide | Level 3 forbidden: "Deleting anything (… records)" | **Yes** |
| Upload slide images to the existing private `product-images` bucket | Not covered by a Level 3 bullet | No |
| Admin page + server functions (`src/routes/admin*`, `src/lib/admin.functions.ts`) | Level 2 protected area — owner approval per PR | No rule edit; your approval on the PR is enough |
| Migration file under `supabase/migrations/` | Level 2 protected area | No rule edit; your approval on the PR is enough |

## Edit 1 — insert this new section after line 45

Insert between the last Level 3 bullet (`- Placing test orders or using real customer data for testing on production.`) and the blank line before `A "notify-then-act" level … is **OFF**.`

```markdown
### 3.1 Owner-approved exception — Homepage Slider Management

The owner authorizes exactly one exception to the Level 3 list above, for this
feature only. An agent may:

- Create one new table, `public.homepage_slides`, holding only slide image,
  heading, subtitle, button text, button link, enabled flag, and display order.
- Add only the row-level security policies that table needs: public read of
  enabled slides, and insert/update/delete restricted to admin users.
- Insert the three slides currently hardcoded in the homepage hero as its
  initial rows.
- Build admin create, read, update, and delete for rows in that table only.
- Upload and replace slide images through the existing private `product-images`
  storage bucket and its existing website image address.

This exception covers nothing else. It does not permit changes to any other
table, any other storage bucket, any other policy, payments, orders,
authentication, customer data, prices, stock, coupons, delivery fees, or store
settings. It ends when the feature is merged and published, or when the owner
removes this section.
```

## Edit 2 — point the three affected bullets at §3.1

Append ` (except as allowed by §3.1)` to the end of exactly these three lines, changing nothing else in them:

```markdown
- Writing to the production database (insert, update, delete, schema changes) (except as allowed by §3.1).
- Granting or changing user roles (including admin), or changing authentication or row-level security (except as allowed by §3.1).
- Deleting anything (files, branches, records) (except as allowed by §3.1).
```

Every other bullet in the Level 3 list stays word-for-word as it is.

## Edit 3 — optional, keeps the file honest

Change line 3 from:

```markdown
**Version:** 1 · **Last updated:** 2026-09-29
```

to:

```markdown
**Version:** 2 · **Last updated:** 2026-12-26
```

## Sections left completely untouched

1, 2, 4, 5, 6, 7, 8, 9 — including "Only the owner edits this file" in §9.

## How to apply it

Section 9 says only the owner edits this file. If you approve, tell me to apply
this text verbatim and I will paste exactly the three edits above into
`docs/AI-RULES.md`, with no other change to the file. If you would rather paste
it yourself, the blocks above are ready to copy.
