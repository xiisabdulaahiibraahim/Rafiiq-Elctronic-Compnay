import { useState } from 'react';
import Dialog, { ConfirmDialog } from '../ui/Dialog.jsx';
import ContentForm from './ContentForm.jsx';

/** Pop-up form for adding or editing one entry. Asks before throwing away changes. */
export default function ItemDialog({ fields, item, onSave, onClose }) {
  const [dirty, setDirty] = useState(false);
  const [askDiscard, setAskDiscard] = useState(false);
  const requestClose = () => (dirty ? setAskDiscard(true) : onClose());

  return (
    <>
      <Dialog title={item ? 'Beddel' : 'Ku dar mid cusub'} onClose={requestClose}>
        <ContentForm fields={fields} saved={item} onSave={onSave} onCancel={requestClose} onDirtyChange={setDirty} />
      </Dialog>
      {askDiscard && (
        <ConfirmDialog
          title="Ma iska daynaysaa isbeddelka?"
          message="Waxa aad ka beddeshay foomkan lama kaydin."
          confirmLabel="Iska daa isbeddelka"
          cancelLabel="Sii wad tafatirka"
          onConfirm={onClose}
          onCancel={() => setAskDiscard(false)}
        />
      )}
    </>
  );
}

export const DeleteDialog = ({ name, ...props }) => (
  <ConfirmDialog
    title="Ma tirtiraysaa?"
    message={`“${name}” waa laga saarayaa website-ka. Dib looma soo celin karo.`}
    confirmLabel="Tirtir"
    {...props}
  />
);
