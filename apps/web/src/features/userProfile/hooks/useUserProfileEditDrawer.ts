"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { useSetCurrentUser } from "@/features/auth";
import { setFormServerError } from "@/shared/lib/setFormServerError";

import { userProfileApi } from "../userProfile.api";
import {
  type UserProfileValues,
  userProfileSchema,
} from "../userProfile.schema";
import type { UpdateProfileRequest, User } from "../userProfile.types";

interface UseUserProfileEditDrawerParams {
  user: User;
}

export function useUserProfileEditDrawer({
  user,
}: UseUserProfileEditDrawerParams) {
  const setCurrentUser = useSetCurrentUser();
  const [open, setOpen] = useState(false);

  const profileForm = useForm<UserProfileValues>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: getUserProfileValues(user),
  });

  const updateProfileMutation = useMutation({
    mutationFn: (body: UpdateProfileRequest) =>
      userProfileApi.updateProfile(body),
    onSuccess: (updatedUser) => {
      setCurrentUser(updatedUser);
      setOpen(false);
    },
    onError: (error) =>
      setFormServerError(profileForm, error, {
        409: { field: "email", message: "Этот email уже зарегистрирован" },
        fallback: "Не удалось обновить данные. Попробуйте ещё раз",
      }),
  });

  const onOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      profileForm.reset(getUserProfileValues(user));
      updateProfileMutation.reset();
    }

    setOpen(nextOpen);
  };

  const onSubmit = profileForm.handleSubmit(({ phone, ...values }) =>
    updateProfileMutation.mutate({ ...values, phone: phone || undefined }),
  );

  return {
    form: profileForm,
    state: {
      open,
      pending: updateProfileMutation.isPending,
    },
    functions: {
      onOpenChange,
      onSubmit,
    },
  };
}

function getUserProfileValues(user: User): UserProfileValues {
  return {
    firstName: user.firstName,
    email: user.email,
    phone: user.phone ?? "",
  };
}
