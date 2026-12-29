# 0004 Filter state in the URL

Status: Accepted
Date: 2026-12-22

## Context

A user can search, pick a currency, and move between pages. The app must remember these choices somewhere.

If it keeps them only in its memory, three ordinary things do not work:

- **Refresh.** The user loses the search and starts again.
- **Share.** A user cannot send a colleague a link to "the failed payments in EUR". The link opens the full
  list.
- **Back.** The browser's back button leaves the page. The user expects the earlier search.

If it keeps them in the page address, for example `?search=pay_134&currency=USD&page=2`, all three work. But
anyone can edit an address, so the app must check each value before it uses it.

The requirements do not ask for either way, so this is our choice. One limit applies: the contract tests
share one address and do not reset it between tests.

## Decision drivers

- An operations user can send a colleague a link to a search.
- A refresh keeps the filters, and the back button works.
- The contract tests pass with no change.
- One owner for the filter state.

## Options

1. **React state only.** Simple, and nothing to validate. A refresh loses the filters, and a link cannot
   carry them.
2. **URL as the source of truth, with `URLSearchParams` and `history`.** The usual pattern for search and
   list pages. No dependency. The values must be parsed and validated.
3. **URL through a library or a router** (`nuqs`, React Router, TanStack Router). Typed params, but a new
   dependency for three values on one page.

## Decision

Option 2, from the first filter task.

- `useFilters` is the only code that reads or writes the URL. It also listens to `popstate`.
- In the URL: the submitted search, the currency, and the page. Default values are left out, so the page
  with no filters is `/`.
- Not in the URL: the draft text in the search input. It follows the submitted search when the user goes
  back or forward.
- Not in the URL: a complex query, such as `id:pay_12 AND currency:AUD` (task 014, 2026-12-29). While it is active, the
  URL has no search, currency or page, so a refresh shows the full list. We will decide its URL form separately.
- Each submit, currency change, clear and page change adds a history entry (`pushState`). A change to the
  same values adds none.
- Invalid values become the default: `page` is a positive integer, `currency` is one of `CURRENCIES`, and
  `search` is trimmed with a maximum of 100 characters.
- A page past the end shows "No payments found." and a button to the first page. We first moved the user to
  the last page, but that needed an effect, a second request and `replaceState` for a rare case.

**Why the browser's own tools.** Options 2 and 3 both make links, refresh and the back button work. Option 2
does it with no new dependency. We have one page and three values, so the extra code is small.

**Why not the others:**

- **React state only** is simpler, but links, refresh and the back button do not work.
- **A library or a router** is better for many pages or many filters.

## Consequences

Positive:

- Links, refresh, and back and forward work.
- The URL and the React Query key hold the same three values, so there is one source of truth.

Negative:

- More code and tests than React state: parsing, validation and `popstate`.
- The search term is in the browser history and can reach server logs. A payment ID is acceptable there.
  A customer name is not, and the API does not search by name.
- In jsdom the URL stays between tests in one file. Our own tests reset it in `afterEach`. The contract
  tests cannot, so run the complete file as well as each step.
