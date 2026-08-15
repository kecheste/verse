import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/skeletons";
import { UserAvatar } from "@/shared/components/user-avatar";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useCurrentUser, useUpdateProfile } from "@/features/auth/hooks/use-auth";

const schema = z.object({
  firstName: z.string().min(1, "First name is required").max(50, "Too long"),
  lastName: z.string().min(1, "Last name is required").max(50, "Too long"),
  handle: z
    .string()
    .min(2, "Pick a handle")
    .regex(/^[a-z0-9_.-]+$/i, "Letters and numbers only"),
});

type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/app/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — Verse" },
      { name: "description", content: "Update how you appear to your Verse collaborators." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { isPending } = useCurrentUser();
  const user = useAuthStore((state) => state.user);
  const updateProfile = useUpdateProfile();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      handle: user?.handle ?? "",
    },
  });

  if (isPending && !user) return <PageSkeleton />;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="This is how collaborators see you across every workspace."
      />

      <div className="surface-panel flex items-center gap-4 p-5">
        <UserAvatar
          name={user ? `${user.firstName} ${user.lastName}` : "Verse user"}
          colorKey={user?.avatarColor}
          size="lg"
        />
        <div>
          <p className="font-medium">{user ? `${user.firstName} ${user.lastName}` : ""}</p>
          <p className="text-sm text-muted-foreground">
            @{user?.handle} · {user?.email}
          </p>
        </div>
        <span className="ml-auto rounded-full bg-accent px-2.5 py-0.5 text-xs capitalize text-accent-foreground">
          {user?.role}
        </span>
      </div>

      <Form {...form}>
        <form
          className="surface-panel max-w-lg space-y-5 p-5"
          onSubmit={form.handleSubmit((values) => updateProfile.mutate(values))}
          noValidate
        >
          <div className="flex gap-4">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>First name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>Last name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="handle"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Handle</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
