"use client";

import { Mail, Plus, Search, UserPlus, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { roleTone, teamRoles } from "@/constants/options";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextField } from "@/components/ui/form-fields";
import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { useDevFlow } from "@/hooks/use-devflow";
import { useToast } from "@/hooks/use-toast";
import type { InviteMemberFormValues, TeamMember, TeamRole } from "@/types";
import { formatDate } from "@/utils/date";
import { validateInviteMemberForm } from "@/utils/validation";

type RoleFilter = "all" | TeamRole;

const emptyInviteForm: InviteMemberFormValues = {
  name: "",
  email: "",
  role: "Engineering",
};

function initials(member: TeamMember): string {
  return member.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TeamView() {
  const { hydrated, members, inviteMember } = useDevFlow();
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");
  const [inviteOpen, setInviteOpen] = useState(false);

  const filteredMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return members.filter((member) => {
      const matchesQuery =
        !normalizedQuery ||
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.email.toLowerCase().includes(normalizedQuery);
      const matchesRole = role === "all" || member.role === role;

      return matchesQuery && matchesRole;
    });
  }, [members, query, role]);

  if (!hydrated) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="Search the fake team roster, filter by role, and invite members locally."
        action={
          <Button
            icon={<UserPlus className="size-4" />}
            onClick={() => setInviteOpen(true)}
          >
            Invite member
          </Button>
        }
      />

      <Card>
        <CardBody className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search members"
            aria-label="Search members"
            className="md:max-w-sm"
          />
          <label className="flex items-center gap-2 md:ml-auto">
            <Search className="size-4 text-zinc-400" />
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as RoleFilter)}
              className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 dark:border-zinc-800 dark:bg-zinc-950"
              aria-label="Filter members by role"
            >
              <option value="all">All roles</option>
              {teamRoles.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </CardBody>
      </Card>

      {filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members match"
          description="Adjust the search term or role filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setRole("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredMembers.map((member) => (
            <Card key={member.id}>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div
                    className={`grid size-12 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white ${member.avatarColor}`}
                  >
                    {initials(member)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base font-semibold text-zinc-950 dark:text-zinc-100">
                        {member.name}
                      </h2>
                      <Badge tone={roleTone[member.role]}>{member.role}</Badge>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-zinc-500 dark:text-zinc-400">
                      <Mail className="size-3.5" />
                      {member.email}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-zinc-500 dark:text-zinc-400">Status</p>
                    <p className="mt-1 font-medium capitalize text-zinc-950 dark:text-zinc-100">
                      {member.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500 dark:text-zinc-400">Joined</p>
                    <p className="mt-1 font-medium text-zinc-950 dark:text-zinc-100">
                      {formatDate(member.joinedAt)}
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <InviteMemberDialog
        open={inviteOpen}
        existingMembers={members}
        onClose={() => setInviteOpen(false)}
        onSubmit={(values) => {
          inviteMember(values);
          addToast({
            title: "Invitation created",
            description: `${values.name} was added as ${values.role}.`,
          });
          setInviteOpen(false);
        }}
      />
    </div>
  );
}

function InviteMemberDialog({
  open,
  existingMembers,
  onClose,
  onSubmit,
}: {
  open: boolean;
  existingMembers: TeamMember[];
  onClose: () => void;
  onSubmit: (values: InviteMemberFormValues) => void;
}) {
  const [values, setValues] = useState<InviteMemberFormValues>(emptyInviteForm);
  const [touched, setTouched] = useState<Record<keyof InviteMemberFormValues, boolean>>({
    name: false,
    email: false,
    role: false,
  });
  const [duplicateEmail, setDuplicateEmail] = useState<string | undefined>();

  useEffect(() => {
    if (open) {
      setValues(emptyInviteForm);
      setTouched({ name: false, email: false, role: false });
      setDuplicateEmail(undefined);
    }
  }, [open]);

  const validation = useMemo(() => validateInviteMemberForm(values), [values]);
  const fieldError = (field: keyof InviteMemberFormValues) => {
    if (field === "email" && duplicateEmail) {
      return duplicateEmail;
    }

    return touched[field] ? validation.errors[field] : undefined;
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, email: true, role: true });
    const duplicate = existingMembers.some(
      (member) => member.email === values.email.trim().toLowerCase(),
    );

    if (duplicate) {
      setDuplicateEmail("This email is already on the team.");
      return;
    }

    setDuplicateEmail(undefined);

    if (validation.valid) {
      onSubmit(values);
    }
  };

  return (
    <Modal
      open={open}
      title="Invite member"
      description="The invitation is added to the local fake roster."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="invite-member-form"
            disabled={!validation.valid}
            icon={<Plus className="size-4" />}
          >
            Invite
          </Button>
        </>
      }
    >
      <form
        id="invite-member-form"
        className="space-y-4"
        onSubmit={submit}
        noValidate
      >
        <TextField
          label="Name"
          value={values.name}
          onChange={(event) =>
            setValues((current) => ({ ...current, name: event.target.value }))
          }
          onBlur={() => setTouched((current) => ({ ...current, name: true }))}
          error={fieldError("name")}
          placeholder="Linus Torvalds"
        />
        <TextField
          label="Email"
          type="email"
          value={values.email}
          onChange={(event) => {
            setDuplicateEmail(undefined);
            setValues((current) => ({ ...current, email: event.target.value }));
          }}
          onBlur={() => setTouched((current) => ({ ...current, email: true }))}
          error={fieldError("email")}
          placeholder="member@company.com"
        />
        <SelectField
          label="Role"
          value={values.role}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              role: event.target.value as TeamRole,
            }))
          }
          onBlur={() => setTouched((current) => ({ ...current, role: true }))}
          error={fieldError("role")}
          options={teamRoles}
        />
      </form>
    </Modal>
  );
}
