import type { Metadata } from "next";
import { ProfileForm } from "@/components/ProfileForm";
import { pageUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile" };

export default async function Profile() {
  const user = await pageUser();
  return (
    <div className="page page-narrow">
      <div className="page-head">
        <div>
          <h1>Profile</h1>
          <p>{user.email}</p>
        </div>
      </div>
      <ProfileForm name={user.name} profile={user.profile} />
    </div>
  );
}
