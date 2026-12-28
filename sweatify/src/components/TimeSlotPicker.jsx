// Helper: cek apakah suatu slot jam di tanggal yang dipilih sudah lewat dari jam sekarang
function isPastTimeSlot(selectedDate, slotValue) {
  if (!selectedDate || !slotValue) return false;

  const [hours, minutes] = String(slotValue).slice(0, 5).split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return false;

  const slotDateTime = new Date(`${selectedDate}T00:00:00`);
  slotDateTime.setHours(hours, minutes, 0, 0);

  return slotDateTime <= new Date();
}

// The grid of time buttons for the chosen date.
// Styles for .time-slots and .time-slot are in pages/Booking.css.
//
//   slots        : [{ value: "08:00", label: "08:00 - 09:00", available: true }, ...]
//   selected     : the chosen slot's value (or "")
//   selectedDate : "YYYY-MM-DD" (misal "2026-12-28")
export default function TimeSlotPicker({
  slots,
  selected,
  selectedDate,
  onSelect,
  loading,
  error,
  onRetry,
}) {
  if (loading) return <p className="state-box">Loading time slots...</p>;

  if (error) {
    return (
      <div className="state-box is-error">
        <p>Could not load time slots: {error}</p>
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <p className="state-box">
        No time slots for this date. Try another date.
      </p>
    );
  }

  return (
    <div className="time-slots" role="group" aria-label="Available time slots">
      {slots.map((slot) => {
        const isPast = isPastTimeSlot(selectedDate, slot.value);
        const isDisabled = !slot.available || isPast;

        let titleText = slot.label;
        if (isPast) titleText = `${slot.label} (sudah lewat)`;
        else if (!slot.available) titleText = `${slot.label} (booked)`;

        return (
          <button
            key={slot.value}
            type="button"
            className={`time-slot ${selected === slot.value ? "selected" : ""} ${
              isDisabled ? "taken" : ""
            }`}
            aria-pressed={selected === slot.value}
            disabled={isDisabled}
            title={titleText}
            onClick={() => !isDisabled && onSelect(slot.value)}
          >
            {String(slot.label || slot.value).split(" - ")[0].slice(0, 5)}
          </button>
        );
      })}
    </div>
  );
}