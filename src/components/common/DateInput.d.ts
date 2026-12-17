import type { ComponentProps } from "react";

interface DateInputProps extends Omit<ComponentProps<"input">, "type"> {
  type?: "date";
  onDateSelect: (value: string) => void;
}

export default function DateInput(
  props: DateInputProps,
): JSX.Element;
