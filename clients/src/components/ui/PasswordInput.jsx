import { forwardRef, useState } from "react";
import Input from "./Input";
import { Eye, EyeOff } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage";

const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const { t } = useLanguage();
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
          aria-label={t(visible ? "Hide password" : "Show password")}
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