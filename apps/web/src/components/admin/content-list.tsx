"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Ellipsis,
  Eye,
  EyeOff,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface ContentListItemView {
  thumbnail: React.ReactNode;
  title: string;
  subtitle?: string;
  isVisible: boolean;
}

interface VisibilityLabels {
  on: string;
  off: string;
}

interface ContentListProps<T extends { id: number }> {
  items: T[] | undefined;
  emptyText: string;
  view: (item: T) => ContentListItemView;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  onToggleVisible: (item: T, isVisible: boolean) => void;
  onReorder?: (items: T[]) => void;
  visibilityLabels?: VisibilityLabels;
}

const DEFAULT_VISIBILITY_LABELS: VisibilityLabels = {
  on: "Харагдана",
  off: "Нуугдсан",
};

const DRAG_START_DISTANCE = 4;

interface ContentRowProps<T extends { id: number }> {
  item: T;
  view: ContentListItemView;
  isSortable: boolean;
  visibilityLabels: VisibilityLabels;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  onToggleVisible: (item: T, isVisible: boolean) => void;
}

function ContentRow<T extends { id: number }>({
  item,
  view,
  isSortable,
  visibilityLabels,
  onEdit,
  onDelete,
  onToggleVisible,
}: ContentRowProps<T>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: !isSortable });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "relative flex items-center gap-3 border-b bg-card px-3 py-2 transition-colors duration-150 last:border-b-0 hover:bg-muted/40",
        isDragging && "z-10 shadow-lg ring-1 ring-border",
      )}
    >
      {isSortable && (
        <button
          ref={setActivatorNodeRef}
          type="button"
          aria-label={`${view.title} — чирж дараалал солих`}
          className="flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
      )}
      <div className="w-20 shrink-0 sm:w-28">{view.thumbnail}</div>
      <button
        type="button"
        onClick={() => onEdit(item)}
        className="grid min-w-0 flex-1 gap-0.5 rounded-md text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <span className="truncate font-medium">{view.title}</span>
        {view.subtitle && (
          <span className="truncate text-sm text-muted-foreground">
            {view.subtitle}
          </span>
        )}
      </button>
      <Badge variant="outline" className="shrink-0 gap-1.5 max-sm:hidden">
        <span
          aria-hidden
          className={cn(
            "size-1.5 rounded-full",
            view.isVisible ? "bg-emerald-500" : "bg-muted-foreground/50",
          )}
        />
        {view.isVisible ? visibilityLabels.on : visibilityLabels.off}
      </Badge>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`${view.title} — үйлдэл`}
              className="data-popup-open:bg-muted"
            />
          }
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => onEdit(item)}>
            <Pencil />
            Засах
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onToggleVisible(item, !view.isVisible)}
          >
            {view.isVisible ? <EyeOff /> : <Eye />}
            {view.isVisible ? "Нуух" : "Харуулах"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onDelete(item)}
          >
            <Trash2 />
            Устгах
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

export function ContentList<T extends { id: number }>({
  items,
  emptyText,
  view,
  onEdit,
  onDelete,
  onToggleVisible,
  onReorder,
  visibilityLabels = DEFAULT_VISIBILITY_LABELS,
}: ContentListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_START_DISTANCE },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  if (!items) {
    return (
      <div className="grid gap-px overflow-hidden rounded-xl border">
        <Skeleton className="h-16 rounded-none" />
        <Skeleton className="h-16 rounded-none" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed px-6 py-10 text-center text-sm text-muted-foreground">
        {emptyText}
      </p>
    );
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!onReorder || !over || active.id === over.id) {
      return;
    }

    const from = items.findIndex((item) => item.id === active.id);
    const to = items.findIndex((item) => item.id === over.id);
    onReorder(arrayMove(items, from, to));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="overflow-hidden rounded-xl border bg-card">
          {items.map((item) => (
            <ContentRow
              key={item.id}
              item={item}
              view={view(item)}
              isSortable={Boolean(onReorder)}
              visibilityLabels={visibilityLabels}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleVisible={onToggleVisible}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
