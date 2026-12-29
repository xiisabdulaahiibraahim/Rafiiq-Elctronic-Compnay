import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import Field from './Field.jsx';

export default function PasswordField(props) {
  const [shown, setShown] = useState(false);
  return (
    <Field
      icon={Lock}
      type={shown ? 'text' : 'password'}
      required
      {...props}
      end={
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          className="grid size-10 place-items-center rounded-lg text-crimson hover:bg-blush"
        >
          {shown ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
        </button>
      }
    />
  );
}
