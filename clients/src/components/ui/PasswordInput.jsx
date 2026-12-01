import { forwardRef, useState } from "react";
import Input from "./Input";
import { Eye, EyeOff } from "lucide-react";

const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);
  
  return (
    <Input
      ref={ref}
      {...props}
      type={visible ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-pressed={visible}
          className="rounded-sm px-2 py-1 text-xs font-semibold text-primary
            hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-primary"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
    />
  );
});

export default PasswordInput;