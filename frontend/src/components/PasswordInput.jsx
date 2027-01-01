import { useState } from "react";
import { RiEyeLine, RiEyeOffLine } from "react-icons/ri";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="password-wrap">
      <input className="input" type={visible ? "text" : "password"} {...props} />
      <button type="button" className="icon-btn" onClick={() => setVisible((v) => !v)} aria-label={visible ? "Hide password" : "Show password"}>
        {visible ? <RiEyeOffLine size={19} /> : <RiEyeLine size={19} />}
      </button>
    </span>
  );
}
