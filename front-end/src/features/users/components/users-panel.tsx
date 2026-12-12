"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { NativeSelect } from "@/components/native-select";
import { ListToolbar } from "@/components/list/list-toolbar";
import { SearchInput } from "@/components/list/search-input";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatJalaliDate } from "@/lib/format";
import { useDeleteUser, useRoles, useUsers } from "../hooks";
import { roleLabel, type User } from "../types";

export function UsersPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: roles } = useRoles();
  const { data, isLoading, isError, refetch } = useUsers({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    role: role || undefined,
  });
  const remove = useDeleteUser();

  const [deleting, setDeleting] = useState<User | null>(null);

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "نام",
      render: (row) => <span className="font-medium">{row.name ?? "-"}</span>,
    },
    {
      key: "phone",
      header: "شماره موبایل",
      render: (row) => <span dir="ltr">{row.phone}</span>,
    },
    {
      key: "roles",
      header: "نقش",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.roles.map((item) => (
            <Badge key={item} variant={item === "admin" ? "default" : "secondary"}>
              {roleLabel(item)}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "created_at",
      header: "تاریخ عضویت",
      render: (row) =>
        row.created_at ? (
          <span className="text-muted-foreground">{formatJalaliDate(row.created_at)}</span>
        ) : (
          "-"
        ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/admin/users/${row.id}/edit`}
            aria-label="ویرایش"
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Pencil className="size-4" />
          </Link>
          <Button variant="ghost" size="icon-sm" aria-label="حذف" onClick={() => setDeleting(row)}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="کاربران" description="مدیریت مدیران، کارشناسان و مشتریان" />

      <div className="space-y-4">
        <ListToolbar>
          <SearchInput
            value={search}
            onValueChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="جستجوی نام یا شماره موبایل…"
          />
          <NativeSelect
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className="w-44"
          >
            <option value="">همهٔ نقش‌ها</option>
            {(roles ?? []).map((item) => (
              <option key={item} value={item}>
                {roleLabel(item)}
              </option>
            ))}
          </NativeSelect>
          <Link href="/admin/users/new" className={buttonVariants()}>
            <Plus className="size-4" />
            افزودن کاربر
          </Link>
        </ListToolbar>

        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          loading={isLoading}
          error={isError}
          onRetry={() => refetch()}
          rowKey={(row) => row.id}
          emptyMessage="کاربری یافت نشد."
        />

        {data ? (
          <Pagination
            currentPage={data.meta.current_page}
            lastPage={data.meta.last_page}
            total={data.meta.total}
            onPageChange={setPage}
          />
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف کاربر"
        description={`آیا از حذف «${deleting?.name ?? deleting?.phone ?? ""}» مطمئن هستید؟`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
