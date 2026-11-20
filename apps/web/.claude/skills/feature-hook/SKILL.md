---
name: feature-hook
# prettier-ignore
description: Extract complex feature logic (forms, modals, mutations, selected-entity or persisted state) out of a React component into one feature hook with a grouped return — form, state, functions, features. Use when writing or refactoring a component that mixes several useState/handlers/effects with its JSX, when a component passes a dozen loose props to its view, or when asked to "move logic into a hook" / "clean up this component".
---

# Extract feature logic into a hook

When a component owns complex feature logic — a form, a couple of modals, a mutation, some persisted state — it turns into a tangle of `useState`, handlers and effects with the UI buried at the bottom. The goal is not a shorter file. Move that logic into **one hook that represents the feature**, with a public contract the component reads:

- the **hook** is the feature controller;
- the **component** is UI composition.

## Before: a component doing everything

```tsx
import { useState } from "react";
import { useDisclosure, useMutation } from "@siberiacancode/reactuse";

const CreateDeckPage = () => {
  const [createDeck, createDeckState] = useMutation(createDeckRequest);
  const editModal = useDisclosure();
  const [selectedDeck, setSelectedDeck] = useState<Deck>();

  const onEdit = (deck: Deck) => {
    setSelectedDeck(deck);
    editModal.open();
  };

  // ...more handlers, more state, and only then the JSX
  return <CreateDeckView /* a dozen loose props */ />;
};
```

## After: one feature hook, grouped return

Group the return by **how the UI consumes it**, not as one flat object:

```tsx
import { useState } from "react";
import { useDisclosure, useForm, useMutation } from "@siberiacancode/reactuse";

interface UseCreateDeckParams {
  initialName: string;
}

export const useCreateDeck = ({ initialName }: UseCreateDeckParams) => {
  const createDeckMutation = useMutation(createDeckRequest);
  const editModal = useDisclosure();
  const [selectedDeck, setSelectedDeck] = useState<Deck>();

  const createDeckForm = useForm<CreateDeckFormValues>({
    defaultValues: { name: initialName },
  });

  const onSubmit = createDeckForm.handleSubmit((values) =>
    createDeckMutation.mutate(values),
  );

  const onEdit = (deck: Deck) => {
    setSelectedDeck(deck);
    editModal.open();
  };

  return {
    form: createDeckForm,
    state: {
      selectedDeck,
      loading: createDeckMutation.isLoading,
    },
    functions: {
      onSubmit,
      onEdit,
    },
    features: {
      editModal,
    },
  };
};
```

The component then reads one model:

```tsx
const { state, functions, form, features } = useCreateDeck(props);
```

Whatever renders it receives this shape directly — no tracing where each value came from.

The examples use `@siberiacancode/reactuse`; use whatever hooks and form library the project actually has in `package.json`. The pattern is the contract shape, not the library.

## The four buckets

Default return vocabulary — buckets describe _how the component uses a value_, not its type:

| Bucket      | Contains                                                                        |
| ----------- | ------------------------------------------------------------------------------- |
| `form`      | the form object or form-specific API                                            |
| `state`     | values the UI renders                                                           |
| `functions` | commands and event handlers the UI calls                                        |
| `features`  | nested feature objects: modals, drawers, popovers, uploaders, child controllers |

Add a bucket (e.g. `refs`) only when the domain needs it, and keep it semantic. Don't invent a group to avoid naming a value; don't dump everything into one flat object. Omit buckets that would be empty.

## Naming

Name the hook after the component or feature it powers; name its params type `Use…Params`:

- `CreateDeckPage` → `useCreateDeck` → `UseCreateDeckParams`
- `CheckoutFlow` → `useCheckoutFlow` → `UseCheckoutFlowParams`

Keep the params type next to the hook; prefer `interface` since it grows with the feature.

## When to extract — and when to split

Extract when the logic is a **real unit of behavior** with a clear contract, not just to shorten a file. The main win is business logic that belongs to one feature scenario:

- a form plus its validation and submit flow;
- a mutation plus the navigation after it succeeds;
- selected-entity and edit-mode state;
- persisted values the feature depends on.

Browser subscriptions (scroll, mouse, resize) qualify too, but they are the smaller case.

When the return shape grows, split by **feature boundary**: pull deck editing into its own `useDeckEditing` only once it is independently meaningful — not merely because the parent hook got long.

## Checklist

1. The hook is named after the feature, with `Use…Params` next to it.
2. The component contains no feature state or handlers — only hook call + JSX.
3. The return is grouped into `form` / `state` / `functions` / `features` (plus semantic extras if needed).
4. Each sub-hook exists because it is an independent feature, not because of file length.
