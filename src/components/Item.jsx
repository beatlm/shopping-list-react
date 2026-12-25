import { CloseIcon } from "./icons";
import QuantityStepper from "./QuantityStepper";

export function Item({ name, quantity = 1, creationUser, onQuantityChange, onDelete }) {
  return (
    <li className="flex items-center gap-2 pl-4 pr-1 py-2">
      <div className="flex-1 min-w-0">
        <p className="text-lg leading-snug break-words">{name}</p>
        {creationUser && <p className="muted text-xs">{creationUser}</p>}
      </div>
      <QuantityStepper value={Number(quantity) || 1} onChange={onQuantityChange} label={name} />
      <button
        type="button"
        onClick={onDelete}
        className="icon-button hover:text-red-600"
        aria-label={`Eliminar ${name}`}
      >
        <CloseIcon />
      </button>
    </li>
  );
}

export default Item;
