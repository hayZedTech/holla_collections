import Swal from "sweetalert2";

function getThemeColors() {
  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");

  return isDark
    ? {
        background: "#0F1C34",
        color: "#F8FAFC",
        cancelButtonColor: "#334155",
      }
    : {
        background: "#FFFFFF",
        color: "#0F172A",
        cancelButtonColor: "#64748B",
      };
}

/**
 * Reusable Holla Collections branded SweetAlert2 confirmation modal.
 * Automatically adapts to Light & Dark mode.
 */
export async function confirmAction({
  title = "Are you sure?",
  text = "This action cannot be undone.",
  confirmText = "Yes, proceed",
  cancelText = "Cancel",
  icon = "warning",
  isDanger = true,
} = {}) {
  const theme = getThemeColors();

  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    focusCancel: isDanger,
    background: theme.background,
    color: theme.color,
    confirmButtonColor: isDanger ? "#E11D48" : "#0B3B8C",
    cancelButtonColor: theme.cancelButtonColor,
    customClass: {
      popup: "!rounded-3xl !shadow-2xl",
      confirmButton: "!rounded-full !px-6 !py-2.5 !font-bold !text-sm",
      cancelButton: "!rounded-full !px-6 !py-2.5 !font-semibold !text-sm",
    },
  });

  return result.isConfirmed;
}
