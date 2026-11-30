import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function CustomDatePicker({
  id,
  selected,
  onChange,
  minDate = new Date(),
  placeholder = "Select date",
}) {
  return (
    <DatePicker
      id={id}
      selected={selected}
      onChange={onChange}
      minDate={minDate}
      placeholderText={placeholder}
      dateFormat="MMM dd, yyyy"
      calendarClassName="aurelia-calendar"
      className="aurelia-date-input"
      showPopperArrow={false}
      autoComplete="off"
      showIcon
      toggleCalendarOnIconClick
    />
  );
}

export default CustomDatePicker;