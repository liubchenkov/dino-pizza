# Naming conventions

## Code identifiers

| What                  | Convention                                                   | Examples                                        |
| --------------------- | ------------------------------------------------------------ | ----------------------------------------------- |
| Components            | `PascalCase` noun, prefixed with the feature/domain          | `AuthCard`, `LoginForm`, `VideoPlayer`          |
| Component props       | `<Component>Props`                                           | `AuthCardProps`                                 |
| Hooks                 | `use` + `PascalCase`, named after the feature it powers      | `useLoginForm`, `useRegisterForm`               |
| Hook params           | `Use<Hook>Params`                                            | `UseLoginFormParams`                            |
| Utilities / functions | `camelCase`, verb first                                      | `getLoginError`, `parseDescription`, `linkify`  |
| Boolean functions     | `is` / `has` / `can` / `should` prefix                       | `isEmailTaken`, `hasErrors`, `shouldRetry`      |
| Event handlers        | `on` + event                                                 | `onSubmit`, `onFieldChange`                     |
| Classes               | `PascalCase` noun                                            | `AuthApi`                                       |
| Class instances       | `camelCase` of the class name                                | `authApi`                                       |
| API requests          | class method, verb named after the action                    | `authApi.login`, `videoApi.getVideo`            |
| Zod schemas           | `camelCase` + `Schema`; reusable field rules + `Field`       | `loginSchema`, `emailField`                     |
| Query factories       | `<DOMAIN>_QUERIES` object of keys and `queryOptions`         | `AUTH_QUERIES.me()`, `VIDEO_QUERIES.detail(id)` |
| Types                 | `PascalCase`, no `I`/`T` prefix; form values end in `Values` | `User`, `LoginValues`                           |
| Constants             | `UPPER_SNAKE_CASE` for fixed module-level values             | `PASSWORD_MIN_LENGTH`, `URL_PATTERN`            |
| Route files           | default export `<Name>Page` / `<Name>Layout`                 | `HomePage`, `LoginPage`, `AuthLayout`           |

Common verb prefixes for utilities: `get` (return a value), `create`
(build a new object), `format` (value → display string), `parse`
(string → structured data), `to` (convert: `toSlug`), `validate`.

Components in `shared/ui` are domain-free, so they get no prefix:
`Button`, `Input`, `Field`.

`UPPER_SNAKE_CASE` is for fixed primitives and patterns (numbers, strings,
regexps). Local data lists such as `const sizes = ["sm", "md"] as const`
stay `camelCase`.

## Files

A file is named exactly after its main export, in the same case:

| File holds         | File name    | Examples                                                  |
| ------------------ | ------------ | --------------------------------------------------------- |
| Component          | `PascalCase` | `AuthCard.tsx`, `LoginForm.tsx`, `QueryProvider.tsx`      |
| Hook               | `camelCase`  | `useLoginForm.ts`                                         |
| Utility / function | `camelCase`  | `getLoginError.ts`, `parseDescription.tsx`, `linkify.tsx` |

- Files in the `api`, `schemas` and type layers are named after the domain
  and carry a suffix: `auth.api.ts`, `queryClient.api.ts`, `login.schema.ts`,
  `auth.types.ts`, `auth.queries.ts`.
- Folders are `kebab-case`: `features/ui-kit/`, `components/`.
- Sub-feature folders are `camelCase`, prefixed with the parent feature:
  `auth/authLogin/`, `auth/authRegister/`, `todo-list/todoListFilters/`.
- One exported component or hook per file. A small private helper used
  only in that file may stay next to it (e.g. `Player` in `VideoPlayer.tsx`).

Exceptions:

- `src/shared/ui/` keeps shadcn's `kebab-case` file names (`button.tsx`,
  `field.tsx`): the shadcn CLI generates them and imports them by these paths.
- Next.js route files keep their reserved names: `page.tsx`, `layout.tsx`, ...

## React Query

Queries live in a factory per domain, in `<domain>.queries.ts` next to
`<domain>.api.ts`. The factory is an object where every value is a function:
levels of the key hierarchy return a key, leaf queries return `queryOptions`.

```ts
export const VIDEO_QUERIES = {
  all: () => ["videos"] as const,

  lists: () => [...VIDEO_QUERIES.all(), "list"] as const,
  list: (page: number, limit: number) =>
    queryOptions({
      queryKey: [...VIDEO_QUERIES.lists(), page, limit] as const,
      queryFn: () => videoApi.getVideos(page, limit),
      placeholderData: (prev) => prev,
    }),

  details: () => [...VIDEO_QUERIES.all(), "detail"] as const,
  detail: (id: string) =>
    queryOptions({
      queryKey: [...VIDEO_QUERIES.details(), id] as const,
      queryFn: () => videoApi.getVideo(id),
    }),
};
```

- Every key extends the level above it, so a level invalidates everything under it:
  - `invalidateQueries({ queryKey: VIDEO_QUERIES.all() })` — the whole domain;
  - `invalidateQueries({ queryKey: VIDEO_QUERIES.lists() })` — every page of the list.
- Add `lists` / `details` levels only when the domain has them. A domain with one
  query stays flat: `AUTH_QUERIES = { all, me }`.
- Components call `useQuery(VIDEO_QUERIES.detail(id))` and never build keys by hand.
- Cache writes take the key from the factory:
  `queryClient.setQueryData(AUTH_QUERIES.me().queryKey, user)` (typed by `queryOptions`).
