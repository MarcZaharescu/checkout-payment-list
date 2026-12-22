# 0014 Unit and component tests

Status: Accepted
Date: 2026-12-22

## Context

The app needs fast tests that show if a change breaks something. The starter already has the tools for this,
and its README names them:

- **Vitest** runs the tests.
- **React Testing Library** tests components the way a person uses them: it finds a button by its name and
  clicks it.

The contract tests that come with the starter use both.

## Decision

We keep Vitest and React Testing Library, as the README of the starter sets out. We did not compare other
tools, because the contract tests already need these two.

## Consequences

- Our own tests and the contract tests use the same tools and run with one command.
- These tests run in a simulated browser. Layout, contrast and keyboard focus need a real one (ADR 0007).
