import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account | Autolink" }] }),
  component: () => <AuthForm mode="register" />,
});
