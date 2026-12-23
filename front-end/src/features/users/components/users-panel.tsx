"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect } from "@/components/native-select";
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
  const [sort, setSort] = useState<{ by: string; dir: "asc" | "desc" } | null>(null);
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: roles } = useRoles();
  const { data, isLoading, isError, refetch } = useUsers({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    role: role || undefined,
    sort_by: sort?.by,
    sort_dir: sort?.dir,
  });
  const remove = useDeleteUser();

  const [deleting, setDeleting] = useState<User | null>(null);

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "نام",
      sortKey: "name",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.name ?? "—"}</span>,
    },
    {
      key: "phone",
      header: "شماره موبایل",
      sortKey: "phone",
      render: (row) => (
        <bdi dir="ltr" className="tabular">
          {row.phone}
        </bdi>
      ),
    },
    {
      key: "roles",
      header: "نقش",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.roles.map((item) => (
            <Badge key={item} variant={item === "admin" ? "default" : "muted"}>
              {roleLabel(item)}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "created_at",
      header: "تاریخ عضویت",
      sortKey: "created_at",
      hideOnTablet: true,
      render: (row) =>
        row.created_at ? (
          <span className="text-muted-foreground">{formatJalaliDate(row.created_at)}</span>
        ) : (
          "—"
        ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (row) => (
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/admin/users/${row.id}/edit`}
                  aria-label="ویرایش کاربر"
                  className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                />
              }
            >
              <Pencil className="size-4" />
            </TooltipTrigger>
            <TooltipContent>ویرایش</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="حذف کاربر"
                  onClick={() => setDeleting(row)}
                />
              }
            >
              <Trash2 className="size-4 text-destructive" />
            </TooltipTrigger>
            <TooltipContent>حذف</TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "کاربران" }]}
        title="کاربران"
        description="مدیریت مدیران، کارشناسان و مشتریان"
        actions={
          <Link href="/admin/users/new" className={buttonVariants({ variant: "brand" })}>
            <Plus className="size-4" />
            افزودن کاربر
          </Link>
        }
      />

      <DataTable
        densityToggle
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        title="فهرست کاربران"
        toolbar={
          <>
            <SearchInput
              value={search}
              onValueChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="جستجوی نام یا شماره موبایل…"
            />
            <NativeSelect
              aria-label="فیلتر نقش"
              className="w-44"
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                setPage(1);
              }}
            >
              <option value="">همهٔ نقش‌ها</option>
              {(roles ?? []).map((item) => (
                <option key={item} value={item}>
                  {roleLabel(item)}
                </option>
              ))}
            </NativeSelect>
          </>
        }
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

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف کاربر"
        description={`آیا از حذف «${deleting?.name ?? deleting?.phone ?? ""}» مطمئن هستید؟ این عمل بازگشت‌پذیر نیست.`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
