import { AppHeader } from "@/components/AppHeader";
import { pageUser } from "@/lib/auth";

export default async function SignedInLayout({ children }: { children: React.ReactNode }) {
  const user = await pageUser();
  return (
    <>
      <AppHeader name={user.name.split(" ")[0]} />
      <main>{children}</main>
    </>
  );
}
