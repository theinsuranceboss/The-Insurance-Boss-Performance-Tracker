import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { format, addMonths, subMonths } from "date-fns";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

/**
 * Custom caption: displays "Month Year" with prev/next arrows.
 * onMonthChange is called with the new Date to navigate.
 */
function CustomCaption({
  displayMonth,
  onMonthChange,
}: {
  displayMonth: Date;
  onMonthChange?: (month: Date) => void;
}) {
  const safeMonth = displayMonth instanceof Date && !isNaN(displayMonth.getTime())
    ? displayMonth
    : new Date();

  return (
    <div className="flex items-center justify-between px-2 py-2 mb-1 border-b border-border">
      <span className="text-sm font-black text-foreground">
        {format(safeMonth, "MMMM yyyy")}
      </span>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          type="button"
          className="h-7 w-7 opacity-70 hover:opacity-100"
          onClick={() => onMonthChange?.(subMonths(safeMonth, 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          type="button"
          className="h-7 w-7 opacity-70 hover:opacity-100"
          onClick={() => onMonthChange?.(addMonths(safeMonth, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  // Determine a safe initial month from props
  const getInitialMonth = (): Date => {
    if (props.defaultMonth instanceof Date && !isNaN(props.defaultMonth.getTime())) {
      return props.defaultMonth;
    }
    if (props.selected instanceof Date && !isNaN((props.selected as Date).getTime())) {
      return props.selected as Date;
    }
    return new Date();
  };

  // Track the displayed month so CustomCaption can navigate
  const [month, setMonth] = React.useState<Date>(getInitialMonth);

  // Keep month in sync when the caller controls it
  const controlledMonth = props.month;
  const onMonthChange = props.onMonthChange;

  const handleMonthChange = React.useCallback(
    (newMonth: Date) => {
      setMonth(newMonth);
      onMonthChange?.(newMonth);
    },
    [onMonthChange]
  );

  const activeMonth = controlledMonth ?? month;

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      showWeekNumber
      formatters={{
        // react-day-picker v8: formatWeekNumber receives a NUMBER (ISO week),
        // NOT a Date. We compute week-of-month from activeMonth + the week number.
        formatWeekNumber: (weekNumber: number) => {
          try {
            // Determine which "week of month" this ISO week corresponds to.
            // We do this by checking the first day of the displayed month.
            const firstOfMonth = new Date(
              activeMonth.getFullYear(),
              activeMonth.getMonth(),
              1
            );
            const firstDayOfWeek = firstOfMonth.getDay(); // 0 = Sun
            // Approximate week index: weekNumber relative to the month's first week
            // We just label sequentially: weeks in the displayed month are 1–5.
            // Use the ISO week of the 1st of month as the base.
            const jan1 = new Date(firstOfMonth.getFullYear(), 0, 1);
            const firstISOWeek =
              Math.ceil(
                ((firstOfMonth.getTime() - jan1.getTime()) / 86400000 +
                  jan1.getDay() +
                  1) /
                  7
              );
            const weekOfMonth = weekNumber - firstISOWeek + 1;
            const clamped = Math.max(1, Math.min(6, weekOfMonth));
            return `W${clamped}`;
          } catch {
            return `W${weekNumber}`;
          }
        },
      }}
      className={cn("p-3", className)}
      classNames={{
        months:
          "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-2",
        caption: "hidden",
        caption_label: "text-sm font-bold",
        nav: "hidden",
        table: "w-full border-collapse",
        head_row: "flex mb-1",
        head_cell:
          "text-muted-foreground font-bold text-[10px] uppercase tracking-wider text-center",
        row: "flex w-full mt-1",
        cell: "h-9 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-medium aria-selected:opacity-100 rounded-lg hover:bg-primary/10 transition-colors"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground font-black shadow-lg",
        day_today:
          "bg-accent text-accent-foreground border-b-2 border-primary",
        day_outside:
          "day-outside text-muted-foreground opacity-30 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        weeknumber:
          "text-[9px] font-black text-primary/50 w-8 flex items-center justify-center border-r border-border mr-1 h-9",
        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
        Caption: (captionProps: any) => (
          <CustomCaption
            displayMonth={captionProps.displayMonth ?? activeMonth}
            onMonthChange={handleMonthChange}
          />
        ),
      }}
      footer={
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            type="button"
            className="text-[10px] font-bold text-muted-foreground hover:text-foreground"
            onClick={() => {
              if (props.onSelect) {
                (props.onSelect as any)(undefined);
              }
            }}
          >
            Clear
          </Button>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            className="text-[10px] font-bold text-primary hover:text-primary/80"
            onClick={() => {
              const today = new Date();
              handleMonthChange(today);
              if (props.onSelect) {
                (props.onSelect as any)(today);
              }
            }}
          >
            Today
          </Button>
        </div>
      }
      {...props}
      // These must come AFTER {...props} to avoid being overridden
      month={activeMonth}
      onMonthChange={handleMonthChange}
    />
  );
}

Calendar.displayName = "Calendar";

export { Calendar };
