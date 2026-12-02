import type { Me } from "../types/types";

type Props = {
  user: { name: string; email: string; image?: string | null };
  me: Me | null;
};

function ProfilePage({ user, me }: Props) {
  return (
    <section className="profile">
      {user.image && <img className="avatar" src={user.image} alt="" />}
      <h2 className="profile-name">{user.name}</h2>
      <p className="profile-email">{user.email}</p>
      {me && <p className="profile-joined">Joined {new Date(me.createdAt).toLocaleDateString()}</p>}
    </section>
  );
}

export default ProfilePage;
