"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import {
  createWorkItem,
  createWorkItems,
  deleteWorkItem,
  moveWorkItems,
  reorderWorkItems,
  searchWorkItems,
  setWorkItemsStatus,
  updateWorkItem,
  type WorkItem,
  type WorkItemPatch,
  type WorkItemStatus,
} from "@/lib/tasks/workItems";

function assertDate(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new Error("날짜가 올바르지 않습니다.");
  }
}

function assertStatus(value: string): asserts value is WorkItemStatus {
  if (value !== "planned" && value !== "done") throw new Error("상태가 올바르지 않습니다.");
}

function cleanBody(body: string): string {
  const trimmed = body.trim();
  if (!trimmed) throw new Error("내용을 입력해주세요.");
  return trimmed;
}

export async function createWorkItemAction(input: {
  date: string;
  body: string;
  status: WorkItemStatus;
  projectId: string | null;
  scheduleId?: string | null;
}): Promise<WorkItem> {
  await requireAdmin();
  assertDate(input.date);
  assertStatus(input.status);

  const item = await createWorkItem({
    date: input.date,
    body: cleanBody(input.body),
    status: input.status,
    projectId: input.projectId || null,
    scheduleId: input.scheduleId || null,
  });
  revalidatePath("/tasks");
  return item;
}

/** 여러 줄 붙여넣기: 한 날짜에 여러 항목을 한 번에 추가한다. */
export async function createWorkItemsAction(input: {
  date: string;
  bodies: string[];
  status: WorkItemStatus;
  projectId: string | null;
}): Promise<WorkItem[]> {
  await requireAdmin();
  assertDate(input.date);
  assertStatus(input.status);
  const bodies = (Array.isArray(input.bodies) ? input.bodies : []).map((b) => b.trim()).filter(Boolean);
  if (bodies.length === 0) throw new Error("내용을 입력해주세요.");
  if (bodies.length > 50) throw new Error("한 번에 50개까지 추가할 수 있습니다.");

  const items = await createWorkItems({
    date: input.date,
    bodies: bodies.map(cleanBody),
    status: input.status,
    projectId: input.projectId || null,
  });
  revalidatePath("/tasks");
  return items;
}

export async function updateWorkItemAction(id: string, patch: WorkItemPatch): Promise<void> {
  await requireAdmin();

  const clean: WorkItemPatch = {};
  if (patch.date === null) {
    // 날짜를 비우면 프로젝트의 "남은 단계"로 돌아간다 — 아직 안 한 일이므로 계획 상태.
    clean.date = null;
    clean.status = "planned";
  } else if (patch.date !== undefined) {
    assertDate(patch.date);
    clean.date = patch.date;
  }
  if (patch.body !== undefined) clean.body = cleanBody(patch.body);
  if (patch.status !== undefined) {
    assertStatus(patch.status);
    clean.status = patch.status;
  }
  if (patch.projectId !== undefined) clean.projectId = patch.projectId || null;

  await updateWorkItem(id, clean);
  revalidatePath("/tasks");
}

export async function moveWorkItemsAction(ids: string[], date: string): Promise<void> {
  await requireAdmin();
  assertDate(date);

  await moveWorkItems(ids, date);
  revalidatePath("/tasks");
}

/** 하루·한 주의 항목을 한 번에 완료하거나, 방금 한 일괄 완료를 되돌린다. */
export async function setWorkItemsStatusAction(ids: string[], status: WorkItemStatus): Promise<void> {
  await requireAdmin();
  assertStatus(status);
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) throw new Error("상태를 바꿀 수 없습니다.");

  await setWorkItemsStatus(ids, status);
  revalidatePath("/tasks");
}

export async function deleteWorkItemAction(id: string): Promise<void> {
  await requireAdmin();

  await deleteWorkItem(id);
  revalidatePath("/tasks");
}

/** 지난 기록 검색 (두 글자 이상). */
export async function searchWorkItemsAction(query: string): Promise<WorkItem[]> {
  await requireAdmin();
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  return searchWorkItems(trimmed.slice(0, 100));
}

/** 끌어서 놓은 순서 저장. date 가 있으면 그 날짜로 옮기고, 없으면(프로젝트 단계) 순서만 바꾼다. */
export async function reorderWorkItemsAction(ids: string[], date?: string): Promise<void> {
  await requireAdmin();
  if (date !== undefined) assertDate(date);
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) throw new Error("순서를 저장할 수 없습니다.");
  await reorderWorkItems(ids, date);
  revalidatePath("/tasks");
}
