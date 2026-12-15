import { useRef } from "react";
import { CalendarIcon } from "@/assets/icons";

export default function DateInput({ className = "", ...props }) {
  const inputRef = useRef(null);

  function openPicker() {
    if (!props.disabled && !props.readOnly) {
      inputRef.current?.showPicker?.();
    }
  }

  return (
    <span className="date-input" onClick={openPicker}>
      <input {...props} ref={inputRef} className={className} />
      <CalendarIcon className="date-input__icon" />
    </span>
  );
}
