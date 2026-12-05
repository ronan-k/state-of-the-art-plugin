import { useEffect, useState } from "react";

type Member = { id: string; name: string; email: string; role: "owner" | "admin" | "member"; avatarUrl: string };

export function MembersList() {
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    fetch("/api/members")
      .then((r) => r.json())
      .then(setMembers);
  }, []);

  async function removeMember(id: string) {
    if (!confirm("Remove this member?")) return;
    await fetch(`/api/members/${id}`, { method: "DELETE" });
    setMembers(members.filter((m) => m.id !== id));
  }

  return (
    <div className="members">
      <h2>Members</h2>
      <ul>
        {members.map((m) => (
          <li key={m.id} className="member-row">
            <img src={m.avatarUrl} width={32} height={32} />
            <span className="name">{m.name}</span>
            <span className="email">{m.email}</span>
            <span className="role">{m.role}</span>
            <button onClick={() => removeMember(m.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
